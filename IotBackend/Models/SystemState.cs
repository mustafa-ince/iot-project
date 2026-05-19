namespace IotBackend.Models
{
    public class SystemState
    {
        public bool isAiMode { get; set; } = true;
        public int manualPwm { get; set; } = 0;
        public int currentBulutOrani { get; set; } = 0;
        public SensorData lastSensorData { get; set; } = new SensorData();
    }
}