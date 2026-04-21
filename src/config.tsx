import React from 'react';
import UtilsCmd from './utils';

export interface BlockConfig {
  id: string;
  text: string;
  subText: string;
  color: string;
  heightRatio: number; // 0.1 to 1.0 (1.0 = 80% of screen height)
  width: number;
  depth: number;
  rotation: [number, number, number];
  offset: [number, number, number]; // [x, y, z]
  fontSize: string;
  hoverHtml: React.ReactNode;
  popupItems: PopupListItem[];
  callback: () => void;
}

export interface PopupListItem {
  id: string;
  cover: string;
  title: string;
  description: string;
  btn: {
    text: string;
    callback: () => void;
  };
}

export const blocksConfig: BlockConfig[] = [
  {
    id: 'blog', text: '博客', subText: 'blog', color: '#636b5d', heightRatio: 1.0, width: 6, depth: 2,
    rotation: [0, Math.PI / 6, 0], offset: [0, 0, 0], fontSize: '1.6rem',
    hoverHtml: <div><h3 className="font-bold mb-1">博客 blog</h3>
      <p className="text-sm">探索时间的长河，回顾历史的记忆</p>
    </div>,
    popupItems: [],
    callback: () => {
      UtilsCmd.openNewTab('https://blog.scarletborder.cn')
    }
  },
  {
    id: 'mvz', text: '游戏相关', subText: 'Game', color: '#787360', heightRatio: 0.85, width: 6, depth: 2,
    rotation: [0, Math.PI / 6, 0], offset: [8, 0, 0], fontSize: '1.6rem',
    hoverHtml: <div><h3 className="font-bold mb-1">游戏相关</h3><p className="text-sm">和游戏相关的项目</p></div>,
    popupItems: [
      {
        id: 'mvz-play',
        cover: 'MVZ443',
        title: 'MC大战僵尸 443版',
        description: 'h5小游戏，MC大战僵尸2的同人游戏',
        btn: {
          text: '进入',
          callback: () => {
            UtilsCmd.openNewTab('https://scarletborder.github.io/MVZ443/')
          },
        },
      },
      {
        id: 'sts2-mod1',
        cover: 'sts2',
        title: 'sts2-Drumfish',
        description: '一个杀戮尖塔2人物mod',
        btn: {
          text: '查看',
          callback: () => { UtilsCmd.openNewTab('https://github.com/scarletborder/sts2-drumfish'); }
        },
      },
    ],
    callback: () => { }
  },
];

export const museumLogs = [
  { id: 1, date: '2026-04-21', content: '更新了导航网站的 3D 交互逻辑，支持滚轮左右滑动。' },
];
