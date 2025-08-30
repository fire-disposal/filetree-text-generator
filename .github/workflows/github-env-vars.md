# GitHub Actions 环境变量说明

在使用 release.yml 自动发布 Obsidian 插件时，需在 GitHub 仓库设置以下环境变量（Secrets）：

- **GITHUB_TOKEN**  
  用于 GitHub Actions 发布 Release、上传资源等操作。无需手动设置，GitHub 会自动提供，但如需自定义权限可自行添加。

> 建议在仓库的「Settings」→「Secrets and variables」→「Actions」中确认 GITHUB_TOKEN 已配置。
