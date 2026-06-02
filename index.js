/**
 * 设备定位服务 - Vercel Serverless
 * 域名: wildfield.com.cn
 * 功能: 浏览器原生GPS定位 + 数据接收
 * 无需微信JS-SDK，任何浏览器都能用
 */

const express = require('express');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 存储定位数据（内存存储，重启后丢失）
let locationData = [];

/**
 * 首页 - 定位页面（浏览器原生GPS）
 */
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <title>设备GPS定位 - 旷野云报</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    }
    .container {
      background: white;
      border-radius: 20px;
      padding: 40px 30px;
      width: 100%;
      max-width: 400px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      text-align: center;
    }
    h1 { color: #333; font-size: 24px; margin-bottom: 10px; }
    .subtitle { color: #666; font-size: 14px; margin-bottom: 30px; }
    .location-box {
      background: #f5f5f5;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 30px;
      min-height: 120px;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .coord { font-size: 20px; font-weight: bold; color: #333; margin: 5px 0; font-family: monospace; }
    .accuracy { font-size: 12px; color: #999; margin-top: 10px; }
    .btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 15px 40px;
      font-size: 16px;
      border-radius: 25px;
      cursor: pointer;
      width: 100%;
      margin-bottom: 10px;
      transition: transform 0.2s;
    }
    .btn:active { transform: scale(0.98); }
    .btn:disabled { background: #ccc; cursor: not-allowed; }
    .btn-success { background: #28a745; }
    .status { margin-top: 20px; padding: 10px; border-radius: 8px; font-size: 13px; }
    .status.loading { background: #fff3cd; color: #856404; }
    .status.success { background: #d4edda; color: #155724; }
    .status.error { background: #f8d7da; color: #721c24; }
    .tips {
      margin-top: 20px;
      padding: 15px;
      background: #e7f3ff;
      border-radius: 10px;
      text-align: left;
      font-size: 12px;
      color: #666;
    }
    .device-info {
      margin-top: 15px;
      padding: 10px;
      background: #f0f0f0;
      border-radius: 8px;
      font-size: 12px;
      color: #666;
    }
    input[type="text"] {
      width: 100%;
      padding: 12px;
      margin: 10px 0;
      border: 1px solid #ddd;
      border-radius: 8px;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>📍 设备GPS定位</h1>
    <p class="subtitle">获取当前位置经纬度坐标</p>
    
    <div class="device-info">
      <input type="text" id="deviceId" placeholder="设备编号（如：307C001）" value="307C001">
      <input type="text" id="locationName" placeholder="位置名称（如：深圳办公室）">
    </div>
    
    <div class="location-box" id="locationBox">
      <p id="statusText">点击按钮获取位置</p>
    </div>
    
    <button class="btn" id="getBtn" onclick="getLocation()">📍 获取当前位置</button>
    <button class="btn btn-success" id="submitBtn" onclick="submitLocation()" style="display:none;">✅ 提交位置</button>
    
    <div id="statusDiv" class="status" style="display:none;"></div>
    
    <div class="tips">
      <strong>💡 使用提示</strong><br>
      1. 首次使用需授权位置权限<br>
      2. 建议在室外空旷处使用<br>
      3. 定位精度约5-50米<br>
      4. 支持所有手机浏览器
    </div>
  </div>

  <script>
    let latitude = null;
    let longitude = null;
    let accuracy = null;
    let timestamp = null;

    function getLocation() {
      const btn = document.getElementById('getBtn');
      const statusText = document.getElementById('statusText');
      
      if (!navigator.geolocation) {
        showError('您的浏览器不支持定位功能');
        return;
      }
      
      btn.disabled = true;
      btn.textContent = '定位中...';
      statusText.textContent = '正在获取GPS位置...';
      showStatus('loading', '正在获取位置，请稍候...');
      
      navigator.geolocation.getCurrentPosition(
        function(position) {
          latitude = position.coords.latitude;
          longitude = position.coords.longitude;
          accuracy = position.coords.accuracy;
          timestamp = new Date().toLocaleString('zh-CN');
          
          document.getElementById('locationBox').innerHTML = 
            '<p style="color:#666;font-size:12px;">纬度 Latitude</p>' +
            '<p class="coord">' + latitude.toFixed(6) + '</p>' +
            '<p style="color:#666;font-size:12px;margin-top:10px;">经度 Longitude</p>' +
            '<p class="coord">' + longitude.toFixed(6) + '</p>' +
            '<p class="accuracy">精度: ±' + Math.round(accuracy) + '米 | ' + timestamp + '</p>';
          
          showStatus('success', '✅ 定位成功！精度 ±' + Math.round(accuracy) + '米');
          
          btn.style.display = 'none';
          document.getElementById('submitBtn').style.display = 'block';
        },
        function(error) {
          let errorMsg = '';
          switch(error.code) {
            case 1:
              errorMsg = '请允许获取位置权限';
              break;
            case 2:
              errorMsg = '无法获取位置（请检查GPS是否开启）';
              break;
            case 3:
              errorMsg = '定位超时，请重试';
              break;
            default:
              errorMsg = '定位失败：' + error.message;
          }
          showError(errorMsg);
          btn.disabled = false;
          btn.textContent = '📍 重新定位';
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0
        }
      );
    }

    function submitLocation() {
      if (!latitude || !longitude) {
        showError('请先获取位置');
        return;
      }
      
      const deviceId = document.getElementById('deviceId').value || '307C001';
      const locationName = document.getElementById('locationName').value || '';
      
      const data = {
        deviceId: deviceId,
        locationName: locationName,
        latitude: latitude,
        longitude: longitude,
        accuracy: accuracy,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
      };
      
      fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          showStatus('success', '✅ 位置提交成功！\n设备：' + deviceId);
          document.getElementById('submitBtn').textContent = '✅ 已提交';
          document.getElementById('submitBtn').disabled = true;
        } else {
          showError('提交失败：' + result.message);
        }
      })
      .catch(err => {
        console.error('提交失败:', err);
        showError('提交失败，请检查网络');
      });
    }

    function showStatus(type, msg) {
      const div = document.getElementById('statusDiv');
      div.className = 'status ' + type;
      div.innerHTML = msg.replace(/\n/g, '<br>');
      div.style.display = 'block';
    }

    function showError(msg) {
      showStatus('error', '❌ ' + msg);
    }
  </script>
</body>
</html>
  `);
});

/**
 * 接收定位数据
 */
app.post('/api/location', (req, res) => {
  const { deviceId, locationName, latitude, longitude, accuracy, timestamp, userAgent } = req.body;
  
  const data = {
    deviceId: deviceId || 'unknown',
    locationName: locationName || '',
    latitude: latitude,
    longitude: longitude,
    accuracy: accuracy,
    timestamp: timestamp || new Date().toISOString(),
    ip: req.headers['x-forwarded-for'] || req.ip,
    userAgent: userAgent || req.headers['user-agent']
  };
  
  // 保存到内存（最多保存100条）
  locationData.unshift(data);
  if (locationData.length > 100) {
    locationData = locationData.slice(0, 100);
  }
  
  console.log('收到定位数据:', data);
  
  res.json({
    success: true,
    message: '定位数据已保存',
    data: { deviceId, latitude, longitude }
  });
});

/**
 * 查询定位记录
 */
app.get('/api/locations', (req, res) => {
  res.json({
    success: true,
    count: locationData.length,
    data: locationData
  });
});

/**
 * 健康检查
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    time: new Date().toISOString(),
    domain: 'wildfield.com.cn',
    records: locationData.length
  });
});

// Vercel Serverless 导出
module.exports = app;

// 本地开发时使用
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
