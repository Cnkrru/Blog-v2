---
order: 10
title: WindowsOS-2-python开发环境配置
date: 2026-11-29
category: WindowsOS
tags: [Windows, python]
description: 记录Windows上配置开发环境的方法
keywords: Windows，python
---
## 简介
python是一种解释性语言，运行在python虚拟机上(python.exe)

python主要用于数据分析，科研领域，也被用于后端服务，有flask，fastAPI等HTTP后端框架

python不适合构建APP，常用来写一些简单的脚本，现在也常用于AI开发

python虽然慢，但是胜在语法简单，开发速度快，不需要编译，硬件水平上来的话，硬件算力高可以弥补软件性能的缺点
## 详细
### 1. 下载python解释器安装包
> python官网:[https://www.python.org/](https://www.python.org/)  
> python解释器下载页:[https://www.python.org/downloads/](https://www.python.org/downloads/)
- 挑一个自己想用的解释器版本下载就行
  - 这里我选的是12.7,版本不是越新越好,要考虑库成熟度,python12.7是两年前的，库挺成熟
- 下载页:
![python下载页](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/python下载页.png)
- 这里看自己的系统是什么，是什么架构的，大部分人的应该是Windows 64位,对应图片中的`Windows installer(64bit)`
### 2. 安装过程
#### 1. 第一步
> 双击安装包
- ![python安装第一步](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/python-install-1.png)
- 把`add python.exe to PATH`勾选上
- 选择`customize installation`
#### 2. 第二步
- ![python安装第二步](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/python-install-3.png)
- 这一步pip一定要勾选上，pip是python的官方包管理器
- 文档和测试可以不管
#### 3. 第三步
- ![python安装第三步](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/python-install-4.png)
- 把`add python to environment variables`勾选上
- 把安装目录改为自己指定的文件夹位置
#### 4. 安装完成后
> 再次运行安装包会进入`Modify Setup`界面，可以修改组件、修复或卸载
- ![python修改安装](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/python-install-2.png)
### 3. 安装结果
::: filetree
- python/ | 解释器安装目录
  - DLLs/ | 内置的 C 扩展模块依赖
  - include/ | 编译 C 扩展所需的头文件
  - Lib/ | 标准库源码
  - libs/ | 链接用的 .lib 文件
  - Scripts/ | pip 等可执行脚本
  - tcl/ | Tkinter 依赖的 Tcl/Tk 运行库
  - python.exe | 解释器主程序
  - pythonw.exe | 不带控制台窗口的解释器
  - python3.dll | 稳定的 ABI 转发层
  - python312.dll | 3.12 版解释器核心
  - vcruntime140.dll、vcruntime140_1.dll | VC++ 运行库
  - LICENSE.txt | 许可证
  - NEWS.txt | 更新日志
:::
### 4. 验证
打开一个powershell，输入:
```sh
python -help    // 输出python解释器旗标指令集
```
或者
```sh
python -v   // 输出python解释器版本相关内容
```
或者
```sh
python  // 输出python解释器版本
```
:::info
pip也可以用类似指令验证一下，如果以后涉及其他语言，也是类似的，比如JavaScript的包管理器npm:`npm -v`
:::
### 5. uv
#### 5.1 uv介绍
uv是python生态的一种包管理+项目隔离工具，类似JavaScript的npm

用uv主要是因为不同python项目需要的库不一样，即使是同一个库，需要的版本也可能不一样，uv可以实现每个项目一个包环境，实现项目隔离，使用起来类似npm
#### 5.2 uv配置
##### 1. 安装
打开powershell，输入:
```sh
pip install uv
```
##### 2. 验证
```sh
pip list
```
输出
```sh
Package Version
------- -------
pip     24.2
uv      0.13.10
```
或者
```sh
uv -help
```
### 6. 用uv初始化python项目
#### 1. 初始化
在想要初始化项目的文件夹下打开git bash/powershell
```sh
uv init <project_name>
```
#### 2. 初始化结果
初始化后的项目目录:
:::filetree
- elesys/ | uv 初始化的项目根目录
  - .git/ | uv init 自动初始化的仓库
  - src/
    - elesys/
      - __init__.py
  - .gitignore | 忽略虚拟环境等产物
  - .python-version | 锁定使用的解释器版本
  - pyproject.toml | 项目元数据与依赖声明
  - README.md | 项目说明
:::

#### 3. 配置文件
`pyproject.toml`是项目配置文件，内容类似JavaScript的`package.json`，只不过这个是toml格式的，配置文件常见格式一般是json，toml，yaml，以及老项目用的XML(这里指的不是py，而是各个语言)

```toml
[project]
name = "elesys"
version = "0.1.0"
description = "Add your description here"
readme = "README.md"
authors = [
    { name = "Cnkrru", email = "J19323850@gmail.com" }
]
requires-python = ">=3.12"

[project.scripts]
elesys = "elesys:main"

[build-system]
requires = ["uv_build>=0.13.10,<0.14.0"]
build-backend = "uv_build"

```

|语言|配置文件|
|---|---|
|js|package.json|
|python|pyproject.toml|
|go|gomod|
|rust|cargo.toml|

#### 4. 添加依赖
```sh
uv add <package_name>  // 比如uv add numpy
```
> 安装后，依赖在`.venv`文件夹下,配置文件也会显示安装了哪些第三方包
```diff
+ dependencies = [
+     "numpy>=2.5.5",
+ ]
```