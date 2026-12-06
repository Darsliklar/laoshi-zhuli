// Umumiy holat (faqat xotirada; sahifa yopilsa yo'qoladi)
export const S = {
  cfg: null,        // config.json (ochiq)
  sec: null,        // {botToken, ghToken, owner, repo, branch}
  settings: null,   // {footer, footerOn, slots, autolock}
  templates: [],    // foydalanuvchi shablonlari
  queue: null,      // null = hali yuklanmagan
  history: null,
  draft: null,      // editor holati
};

export const DEFAULT_SETTINGS = {
  footer: '🏮 <a href="https://t.me/samarkand_confucius_institute">Samarqand Konfutsiy instituti</a>',
  footerOn: true,
  slots: ['09:00', '12:00', '15:00', '18:00', '20:00'],
  autolock: 30,
  compress: true,
};

export const channel = () => (S.cfg?.channel || '@samarkand_confucius_institute');
export const channelUser = () => channel().replace(/^@/, '');
