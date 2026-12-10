package br.com.servicosextra.instrumentador;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

/** Abre o WhatsApp já na conversa do número informado, com o PDF anexado. */
@CapacitorPlugin(name = "WhatsApp")
public class WhatsAppPlugin extends Plugin {

    @PluginMethod
    public void enviar(PluginCall call) {
        String telefone = call.getString("telefone", "");
        String arquivo = call.getString("arquivo", "");
        String texto = call.getString("texto", "");
        if (telefone.isEmpty() || arquivo.isEmpty()) {
            call.reject("DADOS_FALTANDO");
            return;
        }
        try {
            File f = new File(Uri.parse(arquivo).getPath());
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            String[] pacotes = { "com.whatsapp", "com.whatsapp.w4b" };
            for (String pacote : pacotes) {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("application/pdf");
                i.putExtra(Intent.EXTRA_STREAM, uri);
                i.putExtra(Intent.EXTRA_TEXT, texto);
                i.putExtra("jid", telefone + "@s.whatsapp.net");
                i.setClipData(ClipData.newRawUri("", uri));
                i.setPackage(pacote);
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    getActivity().startActivity(i);
                    JSObject r = new JSObject();
                    r.put("ok", true);
                    r.put("app", pacote);
                    call.resolve(r);
                    return;
                } catch (ActivityNotFoundException e) {
                    // tenta o próximo (WhatsApp Business)
                }
            }
            call.reject("WHATSAPP_NAO_INSTALADO");
        } catch (Exception e) {
            call.reject("ERRO: " + e.getMessage());
        }
    }
}
