# GitHub Visualizer

A React app that turns a GitHub account into a developer business card: profile, featured projects, contributions and languages.

[origin](https://github.com/pipitonelabs/react-github-visualizer)
[Vercel URL](https://react-github-visualizer-omega.vercel.app/)

## 13주차 주요 변경사항
- 컴포넌트 분리
- 사용자명 검색기능 추가
- 반응형 UI 구조 수정

## Features

- **Profile Card**: Shows the avatar, name, bio and profile README, like a developer business card
- **Language Badges**: Shows the five languages used in the most repositories as shields.io badges on the profile card
- **Featured Projects**: Shows the repositories pinned on the profile as horizontally sliding cards
- **Contribution City**: Draws the contribution calendar as an isometric city, one building per day, with a night view in dark mode
- **Highlights**: Shows stars earned and times forked across all owned public repositories (forks excluded)
- **Repository List**: Shows public repositories with key details, 100 at a time
- **Repository README**: Previews each README in the list and opens the full text in a modal
- **Languages**: Pie chart of programming languages by code size
- **Share Card**: Opens a one-page business card with a QR code, and copies its link including the current theme (`?user=<name>&theme=dark`)
- **Dark Mode**: Follows the OS setting at first, remembers your choice, and can be set with `?theme=`

## Technologies Used

- React 19
- Vite
- Tailwind CSS
- Recharts
- Axios
- Lucide React

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/react-github-visualizer.git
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
