# PixPuz 部署指南

## 24.3 配置部署域名

### 推荐域名
- **主域名**: pixpuz.com
- **备用域名**: pixpuz.app

### DNS 配置

```
A     pixpuz.com      → <服务器IP>
CNAME www.pixpuz.com  → pixpuz.com
```

### Nginx 配置示例

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name pixpuz.com www.pixpuz.com;

    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name pixpuz.com www.pixpuz.com;

    # SSL 证书配置 (见 24.4)
    ssl_certificate /etc/ssl/certs/pixpuz.com.crt;
    ssl_certificate_key /etc/ssl/private/pixpuz.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # 启用 gzip 压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    gzip_min_length 1024;

    # PWA 相关头
    add_header Service-Worker-Allowed "/";
    add_header X-Content-Type-Options "nosniff" always;

    # 静态文件
    root /var/www/pixpuz/dist;
    index index.html;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Service Worker
    location /sw.js {
        add_header Cache-Control "no-cache";
    }

    # 缓存静态资源
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

## 24.4 配置 HTTPS

### 使用 Let's Encrypt (免费)

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d pixpuz.com -d www.pixpuz.com

# 自动续期
sudo certbot renew --dry-run
```

### SSL 配置参数

- TLS 1.2 / 1.3
- HSTS 启用 (max-age=31536000; includeSubDomains)
- OCSP Stapling

## 24.5 部署 PWA 到线上

### 部署步骤

```bash
# 1. 构建生产版本
npm run build:prod

# 2. 上传到服务器
rsync -avz --delete dist/ user@server:/var/www/pixpuz/

# 3. 重启 Nginx
sudo systemctl reload nginx
```

### CI/CD 配置 (GitHub Actions 示例)

创建 `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build:prod

      - name: Deploy to server
        uses: easingthemes/ssh-deploy@v4
        with:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
          REMOTE_HOST: ${{ secrets.REMOTE_HOST }}
          REMOTE_USER: ${{ secrets.REMOTE_USER }}
          TARGET: /var/www/pixpuz/
          SOURCE: dist/
```

## 24.6 验证 PWA 安装能力

### 验证清单

- [ ] Manifest 可访问: https://pixpuz.com/manifest.json
- [ ] Service Worker 注册成功
- [ ] 可以 "添加到主屏幕" / "Install App"
- [ ] 离线时显示应用 (不是浏览器默认错误页)
- [ ] 使用 Lighthouse 验证 PWA 评分 > 90

### Lighthouse 验证命令

```bash
npx lighthouse https://pixpuz.com --view
```

### 关键指标目标

- PWA 安装性: 100%
- Service Worker: 100%
- 离线可用性: 100%
- 响应式: 100%

## 24.7 验证离线可用性

### 测试步骤

1. 打开应用并等待 Service Worker 安装完成
2. 断开网络连接
3. 刷新页面
4. 确认应用仍可正常显示 UI
5. 尝试开始新游戏 (会提示网络错误,这是正常的)

### Service Worker 缓存策略

- **静态资源**: Cache First (永久缓存)
- **HTML**: Network First (确保获取最新)
- **用户图片**: 不缓存 (临时 URL)

### 离线回退页面

当用户离线时访问,应显示友好的提示:
"离线模式下无法加载新图片,但可以继续玩已加载的拼图。"
