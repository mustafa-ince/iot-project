import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Backend'imizin adresi (Açık bıraktığın terminaldeki port)
const API_BASE_URL = "http://localhost:5017/api/Iot"; 

function App() {
  const [status, setStatus] = useState({
    isAiMode: true,
    manualPwm: 0,
    currentBulutOrani: 0,
    lastSensorData: {
      isikDegeri: 0,
      hareket: 0,
      sicaklik: 0
    }
  });

  // Her 2 saniyede bir güncel verileri Backend'den çek
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/status`);
        setStatus(response.data);
      } catch (error) {
        console.error("Veri çekilemedi. Backend çalışıyor mu?", error);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  // Ayarları Backend'e gönder (AI/Manuel değişimi veya PWM ayarı)
  const updateSettings = async (newSettings) => {
    try {
      await axios.post(`${API_BASE_URL}/settings`, {
        ...status,
        ...newSettings
      });
      setStatus(prev => ({ ...prev, ...newSettings }));
    } catch (error) {
      console.error("Ayarlar güncellenemedi", error);
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center', color: '#333' }}>🌍 IoT Akıllı Aydınlatma Paneli</h1>
      
      <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', flexWrap: 'wrap' }}>
        {/* Sensör Verileri Kartı */}
        <div style={cardStyle}>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>📡 Canlı Sensör Verileri</h3>
          <p style={{ fontSize: '1.2rem' }}>🌡️ <strong>Sıcaklık:</strong> {status.lastSensorData.sicaklik.toFixed(1)} °C</p>
          <p style={{ fontSize: '1.2rem' }}>☀️ <strong>Işık (LDR):</strong> {status.lastSensorData.isikDegeri}</p>
          <p style={{ fontSize: '1.2rem' }}>🚶 <strong>Hareket:</strong> {status.lastSensorData.hareket === 1 ? <span style={{color: 'red', fontWeight: 'bold'}}>Tespit Edildi 🚨</span> : "Yok"}</p>
          <hr style={{ margin: '20px 0', border: '1px solid #eee' }} />
          <p style={{ fontSize: '1.2rem', color: '#0066cc' }}>☁️ <strong>Hava Durumu API (Bulut):</strong> %{status.currentBulutOrani}</p>
        </div>

        {/* Kontrol Kartı */}
        <div style={cardStyle}>
          <h3 style={{ borderBottom: '2px solid #eee', paddingBottom: '10px' }}>⚙️ Sistemin Beyni (Kontrol)</h3>
          
          <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <label style={{ cursor: 'pointer', fontSize: '1.1rem' }}>
              <input 
                type="radio" 
                checked={status.isAiMode} 
                onChange={() => updateSettings({ isAiMode: true })}
                style={{ marginRight: '10px', transform: 'scale(1.2)' }}
              /> 
              🤖 Yapay Zeka (Otomatik Karar)
            </label>
            <label style={{ cursor: 'pointer', fontSize: '1.1rem' }}>
              <input 
                type="radio" 
                checked={!status.isAiMode} 
                onChange={() => updateSettings({ isAiMode: false })}
                style={{ marginRight: '10px', transform: 'scale(1.2)' }}
              /> 
              🖐️ Manuel Mod
            </label>
          </div>

          {!status.isAiMode ? (
            <div style={{ background: '#f0f0f0', padding: '15px', borderRadius: '8px' }}>
              <label style={{ fontWeight: 'bold' }}>Işık Şiddeti: {status.manualPwm}</label>
              <br /><br />
              <input 
                type="range" 
                min="0" 
                max="255" 
                value={status.manualPwm}
                onChange={(e) => updateSettings({ manualPwm: parseInt(e.target.value) })}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>
          ) : (
            <div style={{ background: '#e6ffe6', padding: '15px', borderRadius: '8px', border: '1px solid #b3ffb3' }}>
              <p style={{ color: 'green', margin: 0, lineHeight: '1.5' }}>
                <strong>Yapay Zeka Devrede!</strong><br/>
                Sistem şu an; saat, dışarıdaki bulut oranı ve içerideki sensör verilerine göre makine öğrenmesi formülüyle kendi kararını veriyor.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const cardStyle = {
  border: '1px solid #ddd',
  borderRadius: '12px',
  padding: '2rem',
  flex: '1 1 300px',
  boxShadow: '0 8px 16px rgba(0,0,0,0.05)',
  backgroundColor: '#fff'
};

export default App;