var builder = WebApplication.CreateBuilder(args);

// 1. Controller (API) mimarisini projeye dahil ediyoruz
builder.Services.AddControllers();

// 2. CORS Ayarları: React'in bu API'ye sorunsuz erişebilmesi için her yerden gelen isteklere izin veriyoruz
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
});

// 3. ESP32'nin Ağ Üzerinden Erişebilmesi İçin Port Ayarı
// ESP32 kodunda portu 5017 yapmıştın, burada da 0.0.0.0 yaparak
// bilgisayarının tüm ağ arayüzlerinden (Localhost ve Hotspot IP'si) erişime açıyoruz.
builder.WebHost.UseUrls("http://0.0.0.0:5017");

var app = builder.Build();

// 4. CORS politikasını aktifleştir
app.UseCors("AllowAll");

// 5. Controller rotalarını (IotController vb.) bağla
app.MapControllers();

app.Run();