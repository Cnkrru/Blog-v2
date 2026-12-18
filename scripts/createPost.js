/* 文章模板生成：交互输入元数据，写入 posts/post-<order>.md */

import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";

const dir = import.meta.dirname;

/* ====================<template>==================== */
/*
 * fn:生成文章模板
 * des:按固定字段顺序拼接 YAML 头与正文骨架
 * type:private
 * param:order 序号；title 标题；date 日期；category 分类
 * param:tags 标签（逗号分隔，写入数组）；description 描述；keywords 关键词
 * return：完整文章模板文本
 */
function postTemplate(order, title, date, category, tags, description, keywords) {
  return `---
order: ${order}
title: ${title}
date: ${date}
category: ${category}
tags: [${tags}]
description: ${description}
keywords: ${keywords}
---

## 简介

## 详细
`;
}

/* ====================<prompt>==================== */
/*
 * fn:交互收集元数据
 * des:依次询问 7 个字段，返回文章模板和序号
 * type:private
 * return：文章模板文本与序号
 */
async function askMatter() {
  let order = 0;
  let title = "";
  let date = "";
  let category = "";
  let tags = "";
  let description = "";
  let keywords = "";
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  console.log("//====================//");
  console.log("//===文章元数据模板===//");
  console.log("//====================//");
  for (let flag = 0; flag < 7; flag++) {
    if (flag === 0) {
      order = await rl.question("order: ");
    } else if (flag === 1) {
      title = await rl.question("title: ");
    } else if (flag === 2) {
      date = await rl.question("date: ");
    } else if (flag === 3) {
      category = await rl.question("category: ");
    } else if (flag === 4) {
      tags = await rl.question("tags: ");
    } else if (flag === 5) {
      description = await rl.question("des: ");
    } else if (flag === 6) {
      keywords = await rl.question("keywords: ");
    }
  }
  rl.close();

  let matter = postTemplate(
    order,
    title,
    date,
    category,
    tags,
    description,
    keywords,
  );

  return { matter, order };
}

/* ====================<main>==================== */
/*
 * fn:入口
 * des:收集元数据后写入 posts/post-<order>.md
 * type:private
 * return：无
 */
async function main() {
  const res = await askMatter();
  const postPath = path.join(dir, "..", "posts", `post-${res.order}.md`);
  fs.writeFileSync(postPath, res.matter);
}

main();
