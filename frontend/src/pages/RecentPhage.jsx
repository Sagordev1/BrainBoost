import QuizFlow from "../components/QuizFlow";
import "./RecentPhage.css";

// Admin-এর schedule করা quiz (active chapter + start time + duration)
export default function RecentPhage() {
  return <QuizFlow infoUrl="/quiz/recent-phage" />;
}