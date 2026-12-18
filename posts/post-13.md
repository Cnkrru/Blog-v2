---
order: 13
title: WindowsOS-5-Cpp开发环境配置
date: 2026-12-17
category: WindowsOS
tags: [Windows, Cpp]
description: 记录Windows上配置Cpp开发环境的方法
keywords: Windows，Cpp
---

## 简介

### 语言介绍

Cpp是一门编译性语言，广泛用于IT行业基础设施建设，常见于制作各种引擎，谷歌浏览器内核的V8引擎便是用Cpp写出来的，还有一些游戏引擎也是基于Cpp

C是一门编译性语言，广泛用于基础设施建设，比如SQLite，Redis，Linux，Cpython

一般配置Cpp工具链时，会顺带配置C的开发环境，所以这里不再介绍C的开发环境配置，两者工具链重合部分较多

### 不同平台的工具链

<table>
  <thead>
    <tr>
      <th>平台</th>
      <th>工具链</th>
      <th>编译器</th>
      <th>构建工具</th>
      <th>调试器</th>
      <th>标准库</th>
      <th>包管理</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td rowspan="3">Windows</td>
      <td>MSVC</td>
      <td><code>cl.exe</code></td>
      <td>MSBuild、CMake + Ninja</td>
      <td>Visual Studio 调试器、WinDbg</td>
      <td>MSVC STL</td>
      <td>vcpkg、Conan</td>
    </tr>
    <tr>
      <td>MinGW-w64</td>
      <td>GCC（<code>g++</code>）</td>
      <td>Make、CMake + Ninja</td>
      <td>GDB</td>
      <td>libstdc++</td>
      <td>vcpkg、Conan</td>
    </tr>
    <tr>
      <td>Clang / LLVM</td>
      <td>Clang（<code>clang++</code>）</td>
      <td>CMake + Ninja、Make</td>
      <td>LLDB、GDB</td>
      <td>MSVC STL 或 libc++</td>
      <td>vcpkg、Conan</td>
    </tr>
    <tr>
      <td rowspan="2">macOS</td>
      <td>Apple Clang</td>
      <td>Apple Clang（<code>clang++</code>）</td>
      <td><code>xcodebuild</code>、CMake + Ninja</td>
      <td>LLDB</td>
      <td>libc++</td>
      <td>Homebrew、Conan、vcpkg</td>
    </tr>
    <tr>
      <td>GCC（Homebrew）</td>
      <td>GCC（<code>g++-14</code>）</td>
      <td>Make、CMake + Ninja</td>
      <td>GDB、LLDB</td>
      <td>libstdc++</td>
      <td>Homebrew、Conan、vcpkg</td>
    </tr>
    <tr>
      <td rowspan="2">Linux</td>
      <td>GCC</td>
      <td>GCC（<code>g++</code>）</td>
      <td>Make、CMake + Ninja</td>
      <td>GDB</td>
      <td>libstdc++</td>
      <td>apt / dnf / pacman、Conan、vcpkg</td>
    </tr>
    <tr>
      <td>Clang</td>
      <td>Clang（<code>clang++</code>）</td>
      <td>Make、CMake + Ninja</td>
      <td>LLDB、GDB</td>
      <td>libc++ 或 libstdc++</td>
      <td>apt / dnf / pacman、Conan、vcpkg</td>
    </tr>
  </tbody>
</table>

## 详细

### MSVC配置步骤

#### 1. 安装VsBuildTools

1. 微软官方文档地址:[]()
   ![MSVC-1](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/MSVC-1.png)
2. VsBuildTool下载页:[]()
   ![MSVC-2](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/MSVC-2.png)
3. VsBuildTool下载项:
   ![MSVC-3](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/MSVC-3.png)

#### 2. VSinstall配置

1. 安装选项
   ![MSVC-install-1](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/MSVC-install-1.png)
2. 路径选择
   ![MSVC-install-2](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/MSVC-install-2.png)
3. 安装结果
   ![MSVC-install-3](https://cdn.jsdelivr.net/gh/cnkrru/static/blog/postImg/post-13/MSVC-install-3.png)

### Cpp项目配置

#### 1. vscode插件安装

#### 2. vscode插件配置
