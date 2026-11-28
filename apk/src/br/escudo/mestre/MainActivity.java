package br.escudo.mestre;

import android.app.Activity;
import android.content.*;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.*;
import java.util.HashMap;

/** O site inteiro vai nos assets e é servido num endereço interno; nada sai do aparelho. */
public class MainActivity extends Activity {
  private static final String HOST = "escudo.local";
  private static final int ESCOLHER = 1;
  private WebView web;
  private ValueCallback<Uri[]> pendente;

  @Override protected void onCreate(Bundle estado) {
    super.onCreate(estado);
    web = new WebView(this);
    FrameLayout raiz = new FrameLayout(this);
    raiz.setBackgroundColor(Color.rgb(20, 18, 16));
    raiz.addView(web);
    raiz.setOnApplyWindowInsetsListener((v, i) -> { // não deixa a tela ficar sob as barras nem sob o teclado
      Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
      v.setPadding(b.left, b.top, b.right, b.bottom);
      return WindowInsets.CONSUMED;
    });
    setContentView(raiz);

    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    web.addJavascriptInterface(new Ponte(), "AndroidEscudo");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        String esquema = u.getScheme();
        if ("data".equals(esquema) || "blob".equals(esquema)) return null;
        if (HOST.equals(u.getHost())) {
          String c = u.getPath();
          if (c == null || c.equals("/")) c = "/index.html";
          try { return new WebResourceResponse(tipo(c), "utf-8", getAssets().open("site" + c)); }
          catch (IOException e) { /* cai no 404 */ }
        }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Offline", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (HOST.equals(r.getUrl().getHost())) return false;
        String e = r.getUrl().getScheme();
        if ("http".equals(e) || "https".equals(e)) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException x) { avisar("Não há navegador para abrir o link."); }
        }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient() { // também habilita alert e confirm
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> volta, FileChooserParams p) {
        if (pendente != null) pendente.onReceiveValue(null);
        pendente = volta;
        boolean imagem = false;
        for (String a : p.getAcceptTypes()) if (a.startsWith("image/")) imagem = true;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(imagem ? "image/*" : "*/*");
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
        try { startActivityForResult(i, ESCOLHER); }
        catch (ActivityNotFoundException e) { pendente = null; return false; }
        return true;
      }
    });
    if (estado == null || web.restoreState(estado) == null) web.loadUrl("https://" + HOST + "/index.html");
  }

  private static String tipo(String c) {
    if (c.endsWith(".html")) return "text/html";
    if (c.endsWith(".js")) return "text/javascript";
    if (c.endsWith(".css")) return "text/css";
    if (c.endsWith(".woff2")) return "font/woff2";
    if (c.endsWith(".png")) return "image/png";
    return "application/octet-stream";
  }

  private void avisar(String t) { runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show()); }

  /** Chamado pelo JavaScript (js/salvar.js). Só as páginas do próprio app são carregadas no WebView. */
  private class Ponte {
    @JavascriptInterface public String salvar(String nome, String mime, String base64) {
      String limpo = nome.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]+", "").trim();
      if (limpo.isEmpty()) limpo = "arquivo";
      if (limpo.endsWith(".md")) mime = "application/octet-stream"; // senão o Android pode trocar a extensão
      ContentValues v = new ContentValues();
      v.put(MediaStore.Downloads.DISPLAY_NAME, limpo);
      v.put(MediaStore.Downloads.MIME_TYPE, mime);
      v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Escudo do Mestre");
      v.put(MediaStore.Downloads.IS_PENDING, 1);
      ContentResolver cr = getContentResolver();
      Uri u = null;
      try {
        u = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
        try (OutputStream o = cr.openOutputStream(u)) { o.write(Base64.decode(base64, Base64.DEFAULT)); }
        ContentValues fim = new ContentValues();
        fim.put(MediaStore.Downloads.IS_PENDING, 0);
        cr.update(u, fim, null, null);
        avisar("Salvo em Downloads/Escudo do Mestre: " + limpo);
        return "";
      } catch (Exception e) {
        if (u != null) cr.delete(u, null, null);
        return "Não deu para salvar: " + e.getMessage();
      }
    }
    @JavascriptInterface public void copiar(String texto) {
      runOnUiThread(() -> ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Escudo do Mestre", texto)));
    }
  }

  @Override protected void onActivityResult(int pedido, int resultado, Intent dados) {
    if (pedido != ESCOLHER || pendente == null) return;
    Uri[] r = null;
    if (resultado == RESULT_OK && dados != null) {
      ClipData c = dados.getClipData();
      if (c != null) { r = new Uri[c.getItemCount()]; for (int i = 0; i < r.length; i++) r[i] = c.getItemAt(i).getUri(); }
      else if (dados.getData() != null) r = new Uri[]{dados.getData()};
    }
    pendente.onReceiveValue(r);
    pendente = null;
  }

  @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
}
