---
order: 12
title: WindowsOS-4-go开发环境配置
date: 2026-12-05
category: WindowsOS
tags: [Windows, go]
description: 记录Windows上配置go开发环境的方法
keywords: Windows，go
---

## 简介
go是一种编译型语言，它由谷歌开发，自带内存回收机制，性能弱于C/C++/rust这些没有内存回收的语言(内存回收消耗一些性能)，优点在于编译快，语法简单

个人感觉像是编译性语言里的python，目前国内逐渐从Java转向go

Java和go性能在同一量级，Java运行在Java虚拟机(JVM)上，内存占用大，但是生态成熟，开发速度快

go直接编译为机器码，支持交叉编译，编译产物小，运行占用内存小，不过语言较新，不到20年，生态不是特别强，不过有大厂(谷歌，字节等)支持，发展迅速

## 详细
go语言配置极其简单，和安装一个软件一样，不用管环境变量，安装程序自动配置  
> go语言官网:[go官网首页](https://golang.google.cn/)  
> go编译器下载页:[go编译器下载页](https://golang.google.cn/dl/)

### 1. 安装
按照如下图片步骤做就行
1. 首页
![go官网首页](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-15/go-1.png)
2. 下载页
![go下载页](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-15/go-2.png)
> 大多数人是Windows 64位，选`go1.27.4.windows-amd64.msi`
3. 欢迎页
![go安装向导](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-15/go-install-1.png)
4. 同意协议
![go同意协议](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-15/go-install-2.png)
5. 选择go安装地址
![go安装路径](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-15/go-install-3.png)
6. 安装
![go安装进度](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-15/go-install-4.png)
7. 验证
```sh
go version
```
- 输出go编译器的版本
也可以输入`go help`看go编译器CLI的旗标指令

### 2. 初始化go项目
初始项目需要用`go mod`
#### 1. go mod介绍
`go mod`是编译器自带项目管理与包管理工具，类似`npm`，由谷歌官方维护

输入`go mod`可以查看对应指令

| 命令 | 用途 |
|---|---|
| `init` | 在当前目录初始化新模块，建项目第一步 |
| `tidy` | 按代码里的 `import` 增删依赖，日常最常用 |
| `download` | 把依赖下载到本地模块缓存 |
| `graph` / `why` | 排查依赖版本与来源 |
| `vendor` | 把依赖复制进项目 `vendor/`，便于离线或可复现构建 |
| `edit` / `verify` | 脚本化修改 `go.mod`、校验依赖内容 |

#### 2. go mod初始化项目
- 在项目文件夹下打开`powershell/git`，输入:
```sh
go mod init <module_path>
```

- 终端输出:
```console
$ go mod init firstGo
go: creating new go.mod: module firstGo
```
> 参数是模块路径：本地练习可以随便写，发布到仓库时写`github.com/用户名/项目名`

- 文件结构:
:::filetree
- env/ | 项目文件夹(先前自己创建的)
  - go.mod | 指令初始化的文件
:::

#### 3. hello world
1. 在项目文件夹下创建`main.go`,写入:
```go
package main

import "fmt"

func main() {
    fmt.Println("hello")
}
```
2. 运行
```sh
go run .
```
- go文件在vscode里也可以直接运行：安装`Code Runner`插件，或直接用 Go 官方插件运行/调试；Go 已在 PATH 时不需要再配置编译器路径
- 其实还是编译了，不过产物落在系统临时目录(`%TEMP%`)，执行结果再输出到 vscode 终端
3. 编译
```sh
go build
```
> 编译后会出现`firstGo.exe`，名字取模块路径最后一段，和文件夹名无关

:::filetree
- env/ | 项目文件夹(先前自己创建的)
  - go.mod | 指令初始化的文件
  - main.go | 主程序
  - firstGo.exe | 编译出的二进制产物
:::

#### 4. 包管理
1. 安装依赖
```sh
go get <package_name>
```
- 比如:
```sh
go get github.com/google/uuid
```
- 终端输出:
```console
$ go get github.com/google/uuid
go: downloading github.com/google/uuid v1.6.0
go: added github.com/google/uuid v1.6.0
```
- 之后用`go mod tidy`按代码里的`import`增删依赖
2. 文件结构
:::filetree
- env/ | 项目文件夹(先前自己创建的)
  - go.mod | 指令初始化的文件
  - main.go | 主程序
  - firstGo.exe | 编译出的二进制产物
  - go.sum | 依赖校验和
:::
3. 查看依赖
```sh
go list -m all
```
- 会输出主模块和全部依赖的模块路径与版本
