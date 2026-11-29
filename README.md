# GitHub Visualizer

A simple React-based tool for visualizing GitHub repository data, including stats, languages, contributors, and recent activity.

[origin](https://github.com/pipitonelabs/react-github-visualizer)
[Vercel URL](https://react-github-visualizer-omega.vercel.app/)

## 13주차 주요 변경사항
- 컴포넌트 분리
- 사용자명 검색기능 추가
- 반응형 UI 구조 수정

## Features

- **Overview Stats**: Displays total stars, forks, and watchers across all repositories
- **Repository List**: Shows all public repositories with key details
- **Language Breakdown**: Pie chart showing programming languages used
- **Top Contributors**: Bar chart of top contributors for the most starred repository
- **Recent Activity**: List of recent GitHub events
- **Dark Mode**: Toggle between light and dark themes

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

The app automatically fetches and displays data for the configured GitHub user. No additional setup required for basic usage.

## Configuration

To visualize data for a different GitHub user, update the `username` variable in `src/App.jsx`.
