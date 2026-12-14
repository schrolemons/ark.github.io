const links = [
  ["开源许可", "https://github.com/Yue-plus/astro-arknights/blob/main/LICENSE"],
  ["站点状态", "https://monitor.sch-nie.com"],
  ["QQ交流群", "https://qun.qq.com/universal-share/share?ac=1&authKey=bxrQjDCZtHbnA9EW6MpVOuH%2FytkJx6YgPYEsoJUYGr%2F6D7yKVIp8qh9qGFakdYZI&busi_data=eyJncm91cENvZGUiOiI4OTM2MDUzMzciLCJ0b2tlbiI6IkF5VS9odTNsTXVJdnE4RGpwZUk3WGlPQnpDSGUxcVdIVkk5THFxTll3UCtFRlNGRWxHMFhKV3k2RWlZeHdSZXkiLCJ1aW4iOiIyNDMyOTAyNjY1In0%3D&data=bg9ocl3vgexcqjY1z-tNHQG4mymT0Uh6CzFqU7GbfkE6jEetPSlxryKzgqtKid_Z8qaAJ0KeqR0FPBXUu3At-w&svctype=4&tempid=h5_group_info"],
  ["Astro文档", "https://docs.astro.build/zh-cn/getting-started/"],
];

export default function Footer() {
  return <footer className="more-page-footer" id="more-footer">
    <nav aria-label="Footer links">
      {links.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{label}<span aria-hidden="true">↗</span></a>)}
    </nav>
    <div>© 2026 SCHRO LEMONS</div>
  </footer>;
}
