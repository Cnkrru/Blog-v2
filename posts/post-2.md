---
order: 2
title: typescript-1-项目初始化
date: 2026-10-18
category: typescript
tags: [node, npm]
description: 记录JavaScript初始化流程
keywords: typescript
---

## 一、初始化项目

### 1. 初始化JavaScript项目

#### 1. 初始化 
```console
$ npm init

package name: (server) spback
version: (1.0.0)
description: serverPanel backend
entry point: (index.js)
test command: test
git repository:
keywords: serverPanel
author: Cnkrru
license: (ISC) MIT
type: (commonjs) module
```

这里笔者只取了需要自己填写的配置

1. 包名
2. 版本号
3. 描述
4. 入口文件
5. 测试指令(这个后续增添编辑器有提示)
6. git仓库(留空)
7. 关键词
8. 作者
9. 开源协议
10. 类型(这里笔者选的是ESM,CommonJs现在大家不怎么用)

- 生成的配置文件

```json
{
  "name": "spback",
  "version": "1.0.0",
  "description": "serverPanel backend",
  "main": "index.js",
  "scripts": {
    "test": "test"
  },
  "keywords": ["serverPanel"],
  "author": "Cnkrru",
  "license": "MIT",
  "type": "module"
}
```

#### 2. 运行
- 修改`package.json`
```diff
  "scripts": {
-   "test": "test"
+   "start": "node index.js"
  },
```

### 2. 安装typescript

```sh
npm install typescript
```

::: tip
看个人情况，不喜欢写ts，不用也挺好
:::

### 3. 初始化ts配置

```sh
npx tsc --init
```

- 会在根目录生成tsconfig.json
- "rootDir": "./src"
- "outDir": "./dist"
  - 这两个注释解开,源码目录以及构建产物输出目录
- "lib": ["esnext"]
- "types": ["node"]
  - 这两个注释解开,限定环境为node，不导入DOM库

### 4. 修改`package.json`

```diff
- "main": "index.js"
+ "main": "dist/index.js"
```

```diff
- "test": "test"
+ "build": "tsc",
+ "start": "node dist/index.js",
+ "dev": "tsc --watch"
```

---

## 二、hello world

### 1. 在`src`文件夹下创建`index.ts`

```ts
console.log('hello world')
```

### 2. 运行项目

```sh
npm start // 在package.json里配置了start命令
```

---

## 三、热重载

### 1. 安装tsx

- 官网文档地址:[https://tsx.hirok.io/](https://tsx.hirok.io/)

```sh
npm install -D tsx
```

::: info
- node的增强,直接将node指令的`node`替换成`tsx`即可
- 支持热重载(watch模式),自动重新运行更新的ts文件
- 支持直接运行ts文件,而不需要编译为js再运行
- 通过`npx`执行
:::

- npx官方文档地址:[https://docs.npmjs.com/cli/v12/commands/npx](https://docs.npmjs.com/cli/v12/commands/npx)

### 2. 修改`package.json`

```diff
- "dev": "tsc --watch"
+ "dev": "tsx watch src/index.ts"
```

---
