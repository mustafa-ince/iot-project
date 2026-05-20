import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression

# 1. 5 PARAMETRELİ SENTETİK VERİ ÜRETİMİ
np.random.seed(42)
ornek_sayisi = 2000

saatler = np.random.randint(0, 24, ornek_sayisi)
ldr_degerleri = np.random.randint(0, 4095, ornek_sayisi)
bulut_orani = np.random.randint(0, 100, ornek_sayisi)
sicakliklar = np.random.randint(-5, 45, ornek_sayisi)
hareket_durumu = np.random.randint(0, 2, ornek_sayisi) 

pwm_hedefleri = []
for saat, ldr, bulut, sicaklik, hareket in zip(saatler, ldr_degerleri, bulut_orani, sicakliklar, hareket_durumu):
    if hareket == 0:
        hedef = 0
    else:
        if saat >= 19 or saat <= 6:
            hedef = 255 - (ldr * (255 / 4095))
        elif 6 < saat < 19:
            if bulut > 60 and ldr < 2000:
                hedef = 200 - (ldr * (200 / 2000))
            elif ldr < 1000:
                hedef = 100 - (ldr * (100 / 1000))
            else:
                hedef = 0
        else:
            hedef = 0
            
        # Sıcaklık Senaryosu: İçerisi 30 dereceden sıcaksa, LED ısısını azaltmak için parlaklığı %10 düşür
        if sicaklik > 30:
            hedef *= 0.90
            
        # Gürültü (Noise) ekleme
        hedef += np.random.normal(0, 10) 
        
    hedef = max(0, min(255, int(hedef)))
    pwm_hedefleri.append(hedef)

df = pd.DataFrame({
    'Saat': saatler, 
    'LDR': ldr_degerleri, 
    'Bulut': bulut_orani, 
    'Sicaklik': sicakliklar, 
    'Hareket': hareket_durumu, 
    'PWM': pwm_hedefleri
})

X = df[['Saat', 'LDR', 'Bulut', 'Sicaklik', 'Hareket']]
y = df['PWM']

model = LinearRegression()
model.fit(X, y)

w_saat, w_ldr, w_bulut, w_sicaklik, w_hareket = model.coef_
bias = model.intercept_

print("--- 5 PARAMETRELİ YENİ MODEL EĞİTİLDİ ---")
print("C# veya ESP32 tarafında kullanılacak yeni formülünüz:\n")
print(f"int tahminiPWM = ({w_saat:.4f} * saat) + ({w_ldr:.4f} * isikDegeri) + ({w_bulut:.4f} * bulutOrani) + ({w_sicaklik:.4f} * sicaklik) + ({w_hareket:.4f} * hareket) + {bias:.4f};")