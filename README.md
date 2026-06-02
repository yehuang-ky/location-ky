# 设备定位服务 - 旷野云报

## 项目说明
为307C报警器提供GPS定位服务，部署在Vercel上，使用域名 wildfield.com.cn

**特点**：
- ✅ 浏览器原生GPS定位（无需微信JS-SDK）
- ✅ 任何手机浏览器都能用
- ✅ 无需AppSecret
- ✅ 免费部署

## 部署步骤

### 1. 准备代码
项目文件结构：
```
vercel-wx-location/
├── api/
│   └── index.js      # 主服务代码
├── package.json      # 依赖配置
├── vercel.json       # Vercel配置
└── README.md         # 说明文档
```

### 2. 上传到GitHub
1. 在GitHub创建新仓库（如 `wx-location`）
2. 上传这些文件到仓库

### 3. 部署到Vercel
1. 登录 https://vercel.com
2. 点击 "Add New Project"
3. 选择GitHub仓库
4. 点击 "Deploy"

### 4. 配置域名
1. Vercel项目 → Settings → Domains
2. 添加域名：`wildfield.com.cn`
3. 按提示在腾讯云DNS添加解析记录

## 使用方式

### 访问地址
```
https://wildfield.com.cn
```

### 功能
1. 输入设备编号（如：307C001）
2. 输入位置名称（如：深圳办公室）
3. 点击"获取当前位置"
4. 授权位置权限
5. 点击"提交位置"

### API接口
- 首页（定位页面）：`GET /`
- 提交定位：`POST /api/location`
- 查询记录：`GET /api/locations`
- 健康检查：`GET /api/health`

## 注意事项
1. 首次使用需要允许位置权限
2. 建议在室外使用，精度更高
3. 支持所有现代浏览器（Chrome、Safari、微信内置浏览器等）
