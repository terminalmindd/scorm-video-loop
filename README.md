# SCORM Video Döngüsü

Bu Chrome eklentisi, `boschakademi.vidobu.com` üzerindeki normal video oynatıcısını ve SCORM oynatıcısını izler. Ana sayfada görünür bir eğitim bağlantısı bulursa otomatik açar. Ara kartları açar, soruları yanıtlar ve tamamlanan videodan sonraki erişilebilir videoya geçer.

Bir videoyu bir kere açtığında otomatik olarak diğer videoları izleyip geçmeye çalışır. Geçilemeyen videolarda 40×, geçilebilen videolarda 2× hız kullanılabilir. Hız menüsünden 1×, 2×, 4×, 8×, 10×, 20× veya 40× değerlerinden birini seçebilirsin.

## Kurulum

1. Chrome adres çubuğuna `chrome://extensions` yazın.
2. Sağ üstten **Geliştirici modu**nu açın.
3. **Paketlenmemiş öğe yükle** seçeneğine basın.
4. Bu klasörü seçin: `scorm-video-loop`
5. Eğitim sayfasını yenileyin.

Chrome araç çubuğundaki eklenti simgesine basıp **1×**, **2×**, **4×**, **8×**, **10×**, **20×** veya **40×** hızını seçin. Başlangıç hızı **1×** olarak ayarlıdır. Seçilen hız açık derse hemen uygulanır ve sonraki videolarda korunur. 8× ve üstü hızlarda ses kesikli duyulabilir.

Eklenti menüsündeki **Çalıştır** düğmesi otomatik akışı açar. **Durdur** düğmesi otomatik oynatma ve video geçişlerini durdurur.

Bazı eğitim videoları hızlandırılmış izlemeyi geçerli saymayabilir. Normal videolarda da seçtiğin hız uygulanır. Böyle bir durumda tamamlanma kararını site verir.

Eklenti, SCORM oynatıcısının sayfada tuttuğu soru ve seçenek verilerini kullanarak ekranda görünen sorunun yanıtına tıklar. Mevcut kurulumu güncellemek için Chrome uzantılar sayfasında eklentiyi yeniden yükleyip eğitim sekmesini yenileyin.

Eklentiyi durdurmak için `chrome://extensions` sayfasından devre dışı bırakabilir veya kaldırabilirsiniz.

Son videoda mevcut videonun yanında `Tamamlandı` ve müfredatta `%100` göründüğünde ana sayfaya döner ve rastgele başka bir eğitimi açar.

## Yerel ekip takip paneli

`team-monitor` klasöründe, çalışan ajanları ve görev ilerlemesini yerel ağ dışına çıkmadan gösteren animasyonlu takip paneli bulunur.

1. Bilgisayarında Node.js kurulu olduğundan emin ol.
2. `team-monitor/start.bat` dosyasına çift tıkla.
3. Açılan paneli `http://127.0.0.1:8765` adresinden görüntüle.
4. Görev, ilerleme ve ekip bilgilerini `team-monitor/status.json` dosyasından güncelle.

Panel yalnızca `127.0.0.1` üzerinde çalışır, harici servislere bağlanmaz ve verileri iki saniyede bir yeniler. Örnek durum dosyasındaki bilgileri kendi ajan adların ve görevlerinle değiştirebilirsin.
