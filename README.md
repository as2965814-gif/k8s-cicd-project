# AURELIA — Luxury E-Commerce Storefront + Kubernetes CI/CD Pipeline

A dark-luxury e-commerce web application built with HTML, CSS, JavaScript, and an optional Express server, pre-configured for **Project 7: Automated GitOps-Style CI/CD Pipeline Deploying Containerized App to Kubernetes**.

## Features
- Dark obsidian & champagne-gold design system (`Barlow Condensed` + `Inter`)
- 12 curated luxury products across 4 categories (Timepieces, Audio, Cameras, Tech & Carry)
- Live search, category filtering, and price sorting
- Product quick-view modal & slide-over shopping bag drawer
- Persistent cart (`localStorage`), quantity controls, promo code (`AURELIA10` for 10% off), and simulated checkout confirmation
- Pre-wired `Dockerfile`, `k8s/deployment.yaml`, `k8s/service.yaml`, and `.github/workflows/k8s-deploy.yml`

## Preview Locally
- **Fastest:** Double-click `index.html` in your browser (or use VS Code Live Server).
- **With Node.js:** Run `npm install` then `npm start`, and visit `http://localhost:8080`.

## Deploy to Kubernetes via GitHub Actions
1. Extract all files into your project folder (so `Dockerfile`, `k8s/`, and `.github/` are at the root).
2. Ensure `DOCKER_USERNAME` and `DOCKER_PASSWORD` are saved in GitHub repository **Settings > Secrets and variables > Actions**.
3. Push to `main`:
   ```powershell
   git init
   git branch -M main
   git add .
   git commit -m "Deploy AURELIA e-commerce storefront with K8s CI/CD"
   git remote add origin https://github.com/as2965814-gif/k8s-cicd-project.git
   git push -u origin main
   ```
4. Open the **Actions** tab on GitHub to watch the Docker build, push, `kind` cluster deployment, rollout verification, and `curl` smoke test pass.
