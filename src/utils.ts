namespace UtilsCmd {
  export function openNewTab(url: string): void {
    const newWindow = window.open(url, '_blank', 'noopener,noreferrer');
    if (newWindow) {
      newWindow.opener = null;
    } else {
      console.error('跳转失败：弹窗可能被浏览器拦截，请允许弹出窗口。');
    }
  };
}

export default UtilsCmd;