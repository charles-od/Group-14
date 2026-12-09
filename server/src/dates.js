export function pad(n) {
  return n < 10 ? `0${n}` : String(n);
}

export function toDateStr(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseAt(dateStr, time) {
  return new Date(`${dateStr}T${time}:00`).getTime();
}

export function timeLabel(time) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${pad(m)} ${suffix}`;
}
