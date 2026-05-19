using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using IotBackend.Models;

namespace IotBackend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class IotController : ControllerBase
    {
        // Hava durumu API'sine istek atmak için HttpClient
        private static readonly HttpClient _httpClient = new HttpClient();

        // ESP32 BURAYA İSTEK ATACAK
        [HttpPost("sync")]
        public async Task<IActionResult> SyncWithEsp([FromBody] SensorData data)
        {
            // 1. Sensör verilerini RAM'e kaydet (React okuyabilsin diye)
            AppState.State.lastSensorData = data;

            // 2. HAVA DURUMU API'SİNDEN BULUT ORANINI ÇEKME
            try
            {
                // Manisa koordinatları (Farklıysa kendi enlem/boylamını yazabilirsin)
                string url = "https://api.open-meteo.com/v1/forecast?latitude=38.614&longitude=27.4296&current=cloud_cover";
                
                var weatherResponse = await _httpClient.GetStringAsync(url);
                using JsonDocument doc = JsonDocument.Parse(weatherResponse);
                
                // JSON içinden 'cloud_cover' değerini alıyoruz
                int cloudCover = doc.RootElement.GetProperty("current").GetProperty("cloud_cover").GetInt32();
                AppState.State.currentBulutOrani = cloudCover;
            }
            catch
            {
                // İnternet koparsa formül çökmesin diye varsayılan bir değer veriyoruz
                AppState.State.currentBulutOrani = 50; 
            }

            int responsePwm = 0;
            string currentMod = AppState.State.isAiMode ? "AI" : "MANUAL";

            // 3. YAPAY ZEKA KARAR MEKANİZMASI
            if (AppState.State.isAiMode)
            {
                // NOT: Python kodundan çıkan formül ağırlıklarını buraya yazmalısın!
                double w_saat = -2.5, w_ldr = -0.05, w_bulut = 0.8, w_sicaklik = -1.2, w_hareket = 100.0;
                double bias = 150.0;
                
                int saat = DateTime.Now.Hour;

                // Formülün Uygulanması
                double tahminiPWM = (w_saat * saat) + 
                                    (w_ldr * data.isikDegeri) + 
                                    (w_bulut * AppState.State.currentBulutOrani) + 
                                    (w_sicaklik * data.sicaklik) + 
                                    (w_hareket * data.hareket) + bias;

                responsePwm = (int)Math.Max(0, Math.Min(255, Math.Round(tahminiPWM)));

                // Hareket yoksa Python modeline destek olarak kesin kapatma:
                if (data.hareket == 0) responsePwm = 0;
            }
            else
            {
                // Manuel moddaysa React üzerinden ayarlanan değeri kullan
                responsePwm = AppState.State.manualPwm;
            }

            // 4. ESP32'YE CEVAP DÖN
            return Ok(new
            {
                pwm = responsePwm,
                mod = currentMod,
                bulut_orani = AppState.State.currentBulutOrani
            });
        }

        // REACT BURADAN VERİLERİ OKUYACAK
        [HttpGet("status")]
        public IActionResult GetStatus()
        {
            return Ok(AppState.State);
        }

        // REACT BURADAN AYARLARI DEĞİŞTİRECEK
        [HttpPost("settings")]
        public IActionResult UpdateSettings([FromBody] SystemState newState)
        {
            AppState.State.isAiMode = newState.isAiMode;
            AppState.State.manualPwm = newState.manualPwm;
            return Ok(new { message = "Ayarlar kaydedildi." });
        }
    }
}