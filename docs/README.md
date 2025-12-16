# GitHub Pages 部署说明

## 注意事项
此版本部署到 GitHub Pages 后将失去以下功能：
- 文件上传功能
- 数据存储到 Supabase
- 计算结果的保存和查询

## 部署步骤

1. 构建静态文件：
```bash
npm run build:static
```

2. 推送到 GitHub：
```bash
git add .
git commit -m "Configure for GitHub Pages"
git push origin main
```

3. 在 GitHub 仓库设置中启用 GitHub Pages：
- Settings → Pages
- Source 选择 "Deploy from a branch"
- Branch 选择 "main" 和 "/docs" 文件夹
- 点击 Save

## 完整功能部署建议
建议使用 Vercel 或 Netlify 部署完整功能的应用，它们支持：
- 服务器端 API
- 环境变量
- 数据库连接
- 文件上传