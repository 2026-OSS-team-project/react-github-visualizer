# GitHub Visualizer

A React app that turns a GitHub account into a developer business card: profile, featured projects, contributions and languages.

GitHub 계정을 개발자 명함처럼 보여주는 React 앱입니다. 사용자명을 입력하면 프로필, 대표 프로젝트, 기여 기록, 사용 언어를 한 페이지에서 볼 수 있고, QR코드가 있는 명함 카드로 공유할 수 있습니다.

- 배포 URL: https://react-github-visualizer-omega.vercel.app/
- 원본 오픈소스: https://github.com/pipitonelabs/react-github-visualizer

## 원본에서 달라진 점

| 구분 | 원본 | 현재 |
| --- | --- | --- |
| 조회 대상 | 코드에 고정된 사용자 | 검색창과 URL(`?user=`)로 선택 |
| API 호출 | 브라우저에서 직접 호출 (IP당 시간당 60회) | [프록시 서버](https://github.com/ggm77/github-proxy)를 거쳐 호출 (전체 방문자 합산 시간당 5,000회) |
| 언어 통계 | 최근 저장소 5개 기준 | 포크를 제외한 공개 저장소 전체 기준 |
| 화면 구성 | 저장소 통계 위주 | 프로필, 대표 프로젝트, 기여 도시 위주의 명함 형태 |
| 공유 | 없음 | QR코드 명함 카드, 링크 복사 |
| 코드 구조 | `App.jsx` 한 파일 | 컴포넌트 단위로 분리 |
| 제거한 기능 | Total Watchers, Recent Activity, Top Contributors | - |

## Features

- **Profile Card**: Shows the avatar, name, bio and profile README, like a developer business card
- **Language Badges**: Shows the five languages used in the most repositories as shields.io badges on the profile card
- **Featured Projects**: Shows the repositories pinned on the profile as horizontally sliding cards
- **Contribution City**: Draws the contribution calendar as an isometric city, one building per day, with a night view in dark mode
- **Highlights**: Shows stars earned and times forked across all owned public repositories (forks excluded)
- **Repository List**: Shows the first five public repositories, expands to the full list, and loads 100 more at a time
- **Repository README**: Previews each README in the list and opens the full text in a modal
- **Languages**: Pie chart of programming languages by code size
- **Share Card**: Opens a one-page business card with a QR code, and copies its link including the current theme (`?user=<name>&theme=dark`)
- **Dark Mode**: Follows the OS setting at first, remembers your choice, and can be set with `?theme=`

## Technologies Used

- React 19
- Vite
- Tailwind CSS 3 (CSS framework: responsive grid, dark mode)
- Recharts
- Axios
- Lucide React
- react-markdown, remark-gfm, rehype-raw, rehype-sanitize (README rendering)
- qrcode.react
- GitHub REST API and GraphQL API, through a [Spring Boot proxy](https://github.com/ggm77/github-proxy)
- Vercel (deployment)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/2026-OSS-team-project/react-github-visualizer.git
   cd react-github-visualizer
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173`

## Usage

When the URL has no `?user=` value, a modal asks for a GitHub username. You can also open a user directly with `?user=<username>`.

## Configuration

To visualize data for a different GitHub user, use the search bar in the header.

No API key is needed: the GitHub token is kept on the proxy server. To use another proxy, set `VITE_API_BASE_URL` in `.env.local`:

```bash
VITE_API_BASE_URL=http://localhost:8080/api/github
```

The default proxy only accepts requests from `http://localhost:5173` and the deployed URL.

## 팀원별 담당 기능

| 팀원 | 담당 기능 | Pull Request |
| --- | --- | --- |
| 박은별 ([@std9504](https://github.com/std9504)) | UI 수정, 반응형 레이아웃, 저장소 목록 접기와 펼치기 | [#2](https://github.com/2026-OSS-team-project/react-github-visualizer/pull/2), [#5](https://github.com/2026-OSS-team-project/react-github-visualizer/pull/5) |
| 서하민 ([@ggm77](https://github.com/ggm77)) | 컴포넌트 분리, 사용자명 검색, 프록시 서버, 프로필, Featured Projects, Contribution City, README 표시, 통계 개선, 명함 공유 카드 | [#1](https://github.com/2026-OSS-team-project/react-github-visualizer/pull/1), [#3](https://github.com/2026-OSS-team-project/react-github-visualizer/pull/3), [#4](https://github.com/2026-OSS-team-project/react-github-visualizer/pull/4) |

## License

원본 저장소([pipitonelabs/react-github-visualizer](https://github.com/pipitonelabs/react-github-visualizer))에는 License 표기가 없습니다. 이 저장소는 원본을 바탕으로 수업 프로젝트에서 학습 목적으로 개발하였으며, 별도의 License를 지정하지 않았습니다.
