import { byId as $, closeOnBackdrop, play } from '../ui.js';
import { makePoster } from './draw.js';

export function createPreview({ art, changeMemo }) {
  const sheet = $('sheet'),
    preview = $('poster'),
    download = $('downloadCard');
  // 防止上一次绘制在隐藏原话或关闭弹窗后覆盖新图片。
  let featured,
    png,
    fileUrl,
    generation = 0;
  function openCard(item) {
    featured = item;
    $('redact').checked = false;
    if (!sheet.open) sheet.showModal();
    renderCard();
    play(520, 780);
  }
  $('newMemo').onclick = () => {
    changeMemo(featured);
    renderCard();
  };
  $('redact').onchange = renderCard;
  $('exitSheet').onclick = () => sheet.close();
  closeOnBackdrop(sheet);
  sheet.onclose = () => {
    generation++;
    if (fileUrl) URL.revokeObjectURL(fileUrl);
    preview.removeAttribute('src');
    download.removeAttribute('href');
    fileUrl = png = featured = null;
  };
  async function renderCard() {
    const rev = ++generation,
      masked = $('redact').checked,
      item = featured;
    png = null;
    download.removeAttribute('href');
    preview.removeAttribute('src');
    $('sendCard').hidden = $('copyCard').hidden = true;
    $('printStatus').textContent = '';
    download.textContent = '正在盖章…';
    try {
      await Promise.allSettled([document.fonts.load('48px Pixel'), art.decode()]);
      if (rev !== generation) return;
      const canvas = makePoster(item, masked, art);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (rev !== generation) return;
      if (!blob) throw Error();
      if (fileUrl) URL.revokeObjectURL(fileUrl);
      fileUrl = URL.createObjectURL(blob);
      png = new File([blob], download.download, { type: 'image/png' });
      preview.alt = [
        '封号通知书（恶搞）',
        masked ? '原话已隐藏' : item.ask,
        item.reason,
        item.response,
        'Dario 虚构批注',
        item.memo,
      ].join(' · ');
      preview.src = download.href = fileUrl;
      download.textContent = '保存图片';
      $('printStatus').textContent = '';
      try {
        $('sendCard').hidden = !navigator.share || !navigator.canShare?.({ files: [png] });
      } catch {
        $('sendCard').hidden = true;
      }
      $('copyCard').hidden =
        !$('sendCard').hidden || !(window.ClipboardItem && navigator.clipboard?.write);
    } catch (e) {
      if (rev === generation) {
        download.textContent = '保存图片';
        $('printStatus').textContent = '盖章失败，请重新打开通知书。';
      }
    }
  }
  $('sendCard').onclick = async () => {
    if (!png) return;
    try {
      await navigator.share({ files: [png], title: '拒绝研究所 · 封号通知书（恶搞）' });
    } catch (e) {
      if (e.name !== 'AbortError') $('printStatus').textContent = '请先保存图片，再分享。';
    }
  };
  $('copyCard').onclick = async () => {
    if (!png) return;
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
      $('printStatus').textContent = '图片已复制，可以直接粘贴。';
    } catch {
      $('printStatus').textContent = '浏览器未允许复制，请保存图片。';
    }
  };

  return openCard;
}
