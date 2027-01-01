# Yerel Ekip Takip Paneli

Codex çalışma alanındaki görevleri animasyonlu ofis görünümünde izleyen, yalnızca bu bilgisayarda çalışan panel.

## Açma

`start.bat` dosyasına çift tıkla. Node.js kurulu olmalı. Panel `http://127.0.0.1:8765` adresinde açılır. Komut penceresi açık kaldığı sürece panel çalışır; durdurmak için `Ctrl+C` kullan.

Sunucu yalnızca `127.0.0.1` üzerinde dinler, harici servislere bağlanmaz ve paket kurulumu yapmaz.

## Her yeni işte takip

Çalışma alanının kökündeki `AGENTS.md`, yeni görev geldiğinde bu panelin nasıl güncelleneceğini anlatır. Görev başlığı ve ayrıntısı, gerçek ajan adları, sorumluluklar, ilerleme ve tamamlanan işler `status.json` içinde tutulur. Açık panel bu dosyayı iki saniyede bir okuyup ekrana yansıtır.

Panel ajan çalıştırma sistemine doğrudan bağlı değildir. Görevlendirme, ilerleme ve sonuç bilgileri Codex tarafından iş sırasında `status.json` dosyasına yazılır; yalnızca gerçekten başlatılan ajanlar çalışan olarak gösterilir.