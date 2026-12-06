---
order: 11
title: WindowsOS-3-JavaScript开发环境配置
date: 2026-12-01
category: WindowsOS
tags: [Windows, JavaScript, node, nvm]
description: 记录Windows上配置JavaScript开发环境的方法
keywords: Windows，JavaScript
---
## 简介
JavaScript是一种解释性语言，类似于python

JavaScript最初运行在谷歌浏览器的JavaScript引擎(V8)上，只能用于前端，后来V8引擎增加了即时编译器和热点编译器，JavaScript代码先编译为字节码(类似于Java)，再解释执行，运行姿势介于python与Java之间，性能也介于两者之间

后来node团队基于V8引擎，给JavaScript增加了文件读写，HTTP通信等后端能力，开发了node.js运行时，JavaScript可以用于后端开发，目前，还有几种JavaScript运行时，不过node比较经典

V8+前端API(DOM+Fecth+XHR+Canvas)，运行在前端(浏览器上)
V8+后端API(FS+HTTP+SQL),运行在后端(服务器上)

## 详细
### 1. nvm
#### 1.1 num介绍
node.js版本众多，有时候，不同项目需要不同的node版本，nvm可以用于node版本控制，方便开发
> nvm官网:[https://www.nvmnode.com/](https://www.nvmnode.com/)  
基于vitepress做的文档站，内部有多语言切换，可以之间切换到中文部分
#### 1.2 nvm安装 
> nvm下载:[https://www.nvmnode.com/zh/guide/download.html](https://www.nvmnode.com/zh/guide/download.html)
- 根据自己电脑操作系统和架构选就行，大多数人是Windows 64位
##### 1.2.1 第一步
![nvm-1](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/nvm-1.png)
- 和大多软件一样，同一一下协议
##### 1.2.2 第二步
![nvm-2](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/nvm-2.png)
- 路径随便选
- 这里我后来改了，改成`nvm/version`，推荐多套一层
##### 1.2.3 第三步
![nvm-3](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/nvm-3.png)
- 工作模式，选skim就行
##### 1.2.4 第四步
![nvm-4](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/nvm-4.png)
这个默认的就行，想在使用`nvm use <node.js版本>`这个指令时，如果电脑没有这个版本，直接自动下载的话，可以勾选第三个`自动下载缺失版本`
##### 1.2.5 第五步
![nvm-5](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-14/nvm-5.png)
- 填邮件会受到nvm团队的一些有关更新之类的邮件，留空就行，没用

接下来就没问题了，next就行
##### 1.2.6 验证
打开powershell，输入:
```sh
nvm -v
```
nvm安装时直接帮你写到了环境变量，不用管
#### 1.3 nvm安装结果
::: filetree
- nvm/ | Node.js 版本根目录
  - version/ | 已安装的 Node.js 版本，未安装时为空
  - proxy.exe | shim 模式下的模块代理
:::

:::tip
nvm程序以及配套文件都在C盘默认位置，安装时选择文件夹是确定proxy.exe这个工具的位置和以后安装node的位置，所以先前安装时我改了一下位置，多套一层文件夹
:::

### 2. node
接下来说明如何用nvm安装node
#### 1. 安装指定版本node
```sh
nvm install <node_version> // 这里填lts，默认安装最新长期支持版
```
#### 2. 查看安装了哪些版本的node
```sh
nvm list // 带有星号的是当前使用的
```
#### 3. 使用指定版本
```sh
nvm use <nvm_version>   // 最好版本好写准确，如果直接写24，会下载24版本的最新长期支持版，可能不是你需要的版本
```
#### 4. 检查使用的node版本
```sh
node -v
```
#### 5. 检查使用的npm版本
npm是JavaScript生态的包管理器，除此之外，还有yarn，pnpm
```sh
npm -v
```
#### 6. 安装结果
::: filetree
- nvm/ | Node.js 版本根目录
  - version/
    - v24.14.0/ | 当前安装的 Node.js 版本
      - node.exe | Node.js 解释器
      - npm、npm.cmd、npm.ps1 | npm 命令入口
      - npx、npx.cmd、npx.ps1 | npx 命令入口
      - corepack、corepack.cmd | 包管理器版本管理
      - node_modules/
  - .shim/ | shim 模式生成的可执行代理
    - node.exe
    - npm.exe、npx.exe
  - .nodejs/ | 指向 .shim 的目录联接
  - .cache/ | 下载缓存与版本元数据
  - .verify/ | 安装包签名校验公钥
  - proxy.exe | 模块代理
:::
### 3. 初始化JavaScript项目
详情见于:  

[post-2:JavaScript项目初始化以及typescript配置](post-2.html)  

[post-6:typescript代码规范工具配置](post-6.html)

目前JavaScript开发者偏向于写typescript，两篇文章，第一篇是初始化一个express项目，去掉express+swagger部分，照着做就行