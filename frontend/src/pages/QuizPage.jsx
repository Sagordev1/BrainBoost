import { useParams } from "react-router-dom";
import QuizFlow from "../components/QuizFlow";
import "./RecentPhage.css";

// HTML, CSS, JavaScript... সব card-এর জন্য একটাই পেজ: /quiz/html, /quiz/css ...
export default function QuizPage() {
  const { quizKey } = useParams();
  return <QuizFlow key={quizKey} infoUrl={`/quiz/info/${encodeURIComponent(quizKey)}`} />;
}