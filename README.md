# Study Companion 🎓

A comprehensive study webapp built with React and TypeScript, designed to help you optimize your learning with modern productivity techniques and beautiful UI.

## ✨ Features

### 🍅 Smart Pomodoro Timer
- **Dynamic break calculations**: Break time automatically adjusts to study duration × 0.2
- **4-session cycles**: After 4 sessions, enjoy a longer break (study time × 4) × 0.2
- **Hydration reminders**: Never forget to stay healthy during study sessions
- **Customizable durations**: Set study times that work best for you

### 🧠 Spaced Repetition System
- **Automatic scheduling**: Add topics and get reviews on days 1, 3, 5, 7, 14, 21, 28, 30
- **Smart reschedule**: Missed a review? It automatically reschedules to the next day
- **Progress tracking**: See upcoming reviews and completed topics at a glance
- **Review completion**: Mark reviews as complete with visual progress tracking

### ✅ Intelligent Todo System
- **Missed task recovery**: Automatically reschedules incomplete tasks from previous day
- **Priority organization**: See overdue, today's, and upcoming tasks separately
- **Quick completion**: Check off tasks directly from the main dashboard
- **Due date management**: Set deadlines and get visual priority indicators

### 📊 CLAT Performance Calculators

#### Sectional Calculator
- **Subject-wise analysis**: English, Current Affairs, Legal Reasoning, Logical Reasoning, Quantitative Techniques
- **Smart feedback**: Get performance insights based on accuracy and speed
- **Progress graphs**: Visual representation of improvement over time
- **Time efficiency**: Tracks time per section and provides targeted advice

#### Mock Test Calculator
- **Comprehensive analysis**: Overall and section-wise performance tracking
- **Accuracy insights**: Detailed breakdown of performance patterns
- **Time management**: Speed analysis with improvement suggestions
- **Trend visualization**: Line graphs showing progress over multiple attempts

### 🎯 Main Dashboard
- **Study time display**: See total cumulative study hours prominently
- **Countdown timer**: Set deadlines and see precise countdown (days, hours, minutes, seconds)
- **Quick overview**: Upcoming reviews, pending tasks, and overdue items
- **Progress summaries**: Visual cards showing key metrics

### 🎨 Beautiful Design
- **Butter yellow theme**: Warm, calming interface with soft yellow tones
- **Smooth animations**: Fluid transitions using Framer Motion
- **Modern UI/UX**: Professional design with excellent usability
- **Responsive design**: Works perfectly on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd study-companion
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Building for Production

```bash
npm run build
```

The build folder will contain the production-ready app.

## 🛠️ Technology Stack

- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS with custom butter yellow theme
- **Animations**: Framer Motion for smooth transitions
- **Charts**: Chart.js with react-chartjs-2
- **Icons**: Lucide React
- **Date Handling**: date-fns
- **State Management**: React Context API with useReducer
- **Storage**: localStorage for data persistence

## 📱 Key Components

### PomodoroTimer
Smart timer with dynamic break calculation and session management

### SpacedRepetition
Implements proven spaced repetition algorithm for optimal learning

### TodoList
Task management with automatic recovery and priority organization

### CLATCalculators
Specialized calculators for CLAT exam preparation with detailed analytics

### Dashboard
Central hub showing all important information and quick actions

## 🎨 Theme Customization

The app uses a beautiful butter yellow theme defined in Tailwind configuration:

- **Primary Colors**: Warm yellows (#ffdc8b and variations)
- **Background**: Gradient from primary-50 to warm-100
- **UI Elements**: Soft shadows and warm accents
- **Animations**: Gentle fade-ins and smooth transitions

## 💾 Data Storage

All data is stored locally in your browser using localStorage:
- Study sessions and total time
- Spaced repetition schedules
- Todo items and completion status
- CLAT performance data
- Timer settings and preferences

## 🔧 Customization

### Adding New Study Subjects
Modify the sections array in CLAT calculator components to add new subjects.

### Changing Spaced Repetition Intervals
Edit the `REVIEW_INTERVALS` array in `src/utils/spacedRepetition.ts`.

### Theme Modifications
Update colors in `tailwind.config.js` to customize the appearance.

## 🤝 Contributing

This is a personal study companion, but feel free to fork and modify for your own needs!

## 📄 License

This project is for personal use. Feel free to use and modify as needed.

## 🎯 Tips for Best Results

1. **Consistency is key**: Use the spaced repetition system regularly
2. **Set realistic Pomodoro durations**: Start with 25 minutes if unsure
3. **Review your CLAT progress**: Regular assessment helps identify weak areas
4. **Keep your todo list updated**: Daily reviews keep you on track
5. **Use the countdown timer**: Having a visible deadline increases motivation

---

**Happy Studying! 📚✨**

*Remember: Success is not final, failure is not fatal; it is the courage to continue that counts.*
