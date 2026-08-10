import {
  IconPencil, IconUpload, IconUser, IconMail, IconPhone, IconCalendar, IconPin, IconStar,
  IconIdCard, IconFilter, IconMinus, IconExternalLink, IconCheck, IconEye, IconHeart, IconTarget,
} from '../icons.jsx'

const TABS = ['Thông tin chung', 'Sơ yếu lý lịch', 'Công việc & Hợp đồng', 'Bảo hiểm & Phúc lợi', 'Lương & Phụ cấp', 'Thông tin phép', 'Thông tin nghỉ bù']

const FIELDS = [
  { Icon: IconMail, label: 'Email', value: 'tuanln@nhsv.vn' },
  { Icon: IconPhone, label: 'Điện thoại', value: '0379230864', link: true },
  { Icon: IconCalendar, label: 'Ngày sinh', value: '22/12/2002' },
  { Icon: IconPin, label: 'Nguyên quán', value: '--' },
  { Icon: IconUser, label: 'Giới tính', value: 'Nam' },
  { Icon: IconStar, label: 'Hôn nhân', value: 'Độc thân' },
  { Icon: IconIdCard, label: 'Tài khoản 1Office', value: 'tuanln' },
  { Icon: IconPin, label: 'Địa điểm chấm công GPS', value: '- Tất cả' },
]

const CONTRACTS = [
  { title: 'Hợp đồng lao động 1 năm', date: '17/01/2026', code: '16012026/HĐLĐ', tags: ['Hợp đồng lao động 1 năm', 'Nhân viên'] },
  { title: 'Hợp đồng lao động 1 năm', date: '01/01/2026', code: '16012026/HĐLĐ_PL01', tags: ['Hợp đồng lao động 1 năm', 'Nhân viên'] },
]

const CHECKLIST = [
  'Ảnh cá nhân', 'Bản sao giấy khai sinh', 'Bản sao sổ hộ khẩu', 'Bằng cấp, trình độ chuyên môn',
  'Bảo hiểm xã hội', 'Cam kết chính thức', 'Cam kết làm việc', 'Cam kết thai sản', 'Cam kết thử việc',
  'CMT/Căn cước/HC', 'Cơ cấu lương', 'Đánh giá thử việc', 'Đề xuất điều chỉnh chức vụ, thu nhập',
]

const METRICS = [
  ['Ngày công', '0 công'],
  ['Đi muộn', '0 lần'],
  ['Về sớm', '0 lần'],
  ['Xin nghỉ', '0 lần'],
  ['Tăng ca', '0 giờ'],
  ['Làm thêm', '0 giờ'],
]

export default function Profile() {
  return (
    <>
      <div className="subheader">
        <div className="subtabs">
          {TABS.map((t, i) => (
            <div className={`subtab${i === 0 ? ' active' : ''}`} key={t}>{t}</div>
          ))}
        </div>
        <div className="subheader-actions">
          <div className="btn-outline"><IconPencil />Cập nhật</div>
          <div className="btn-outline"><IconUpload />Tải lên</div>
        </div>
      </div>

      <div className="profile-layout">
        <div className="col">
          <section className="panel profile-card">
            <div className="profile-avatar"><IconUser /></div>
            <div className="profile-name">Lương Nhật Tuấn</div>
            <div className="profile-role">Nhân viên</div>
            <div className="profile-dept">Lập trình viên Backend • Phòng phát triển phần mềm</div>
            <div className="profile-code">20251103/00047</div>
            <div className="profile-status"><span className="badge badge-success">Đang làm việc</span></div>
            <div className="profile-fields">
              {FIELDS.map((f) => (
                <div className="profile-field" key={f.label}>
                  <f.Icon />
                  <span className="profile-field-label">{f.label}</span>
                  <span className={`profile-field-value${f.link ? ' link' : ''}`}>{f.value}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Quá trình làm việc</h2>
              <div className="panel-head-actions">
                <div className="icon-btn"><IconFilter /></div>
                <div className="icon-btn"><IconMinus /></div>
              </div>
            </div>
            <div className="timeline-head-row">
              <div className="timeline-dot"></div>
              <div className="timeline-role">Lập trình viên Backend</div>
              <span className="badge badge-success">Đang làm việc</span>
            </div>
            <div className="timeline-body">
              {CONTRACTS.map((c) => (
                <div className="timeline-entry" key={c.date}>
                  <div className="timeline-entry-head">
                    <div className="timeline-entry-title"><IconExternalLink />{c.title}</div>
                    <div className="timeline-entry-date">{c.date}</div>
                  </div>
                  <div className="timeline-entry-tags">
                    {c.code} • <b>{c.tags[0]}</b> • <b>{c.tags[1]}</b>
                  </div>
                  <div className="timeline-entry-breadcrumb">
                    Công ty TNHH Chứng khoán NH Việt Nam › Khối CNTT › Phòng phát triển phần mềm
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="panel" style={{ alignSelf: 'start' }}>
          <div className="panel-head">
            <h2>Tiến trình tiếp nhận hồ sơ</h2>
            <div className="icon-btn"><IconMinus /></div>
          </div>
          <div className="checklist">
            {CHECKLIST.map((item) => (
              <div className="checklist-item" key={item}><IconCheck />{item}</div>
            ))}
          </div>
        </section>

        <div className="col">
          <section className="panel">
            <div className="panel-head">
              <h2>Ý thức làm việc</h2>
              <div className="panel-head-actions">
                <div className="icon-btn"><IconEye /></div>
                <div className="icon-btn"><IconMinus /></div>
              </div>
            </div>
            <div className="notice-banner">
              <span>Bấm vào từng dòng chỉ số để xem chi tiết.</span>
              <button className="notice-btn" type="button">Đã hiểu</button>
            </div>
            <div className="metric-table">
              <div className="metric-head">
                <span>Chỉ số</span>
                <span style={{ display: 'flex', gap: 40 }}><span>Tổng số</span><span>TB Cá nhân / tháng</span></span>
              </div>
              {METRICS.map(([name, total]) => (
                <div className="metric-row" key={name}>
                  <span className="metric-name">{name}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
                    <span className="metric-total">{total}</span>
                    <span className="metric-avg">0</span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head"><h2>Hiệu quả công việc</h2></div>
            <div className="effort-card">
              <div>
                <div className="effort-card-label">Tổng số công việc của bạn</div>
                <div className="effort-card-value">VIỆC</div>
              </div>
              <div className="effort-illustration"><IconTarget /></div>
            </div>
            <div className="effort-row">
              <IconHeart />
              <span className="effort-row-label">Hoàn thành trước hạn</span>
              <div className="effort-bar-track"><div className="effort-bar-fill"></div></div>
              <span className="effort-row-value">0</span>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
