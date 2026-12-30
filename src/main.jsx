window.onerror = function (message, source, lineno, colno, error) {
  console.error("ERROR: " + message + "\nLine: " + lineno + ":" + colno);
};
import React from "react";
import ReactDOM from "react-dom/client";
// A full navigation keeps the public page independent of Firebase and student styles.
const student = new URLSearchParams(location.search).has("app") ||
  (!location.search && !location.hash && (matchMedia("(display-mode: standalone)").matches || navigator.standalone));
if (student) document.documentElement.classList.add("student");
// Give Vite a separate preload list for each route, including its own CSS.
const Entry = import.meta.env.DEV && new URLSearchParams(location.search).has("jamb-review")
  ? React.lazy(() => import("./jamb/Review.jsx"))
  : import.meta.env.DEV && new URLSearchParams(location.search).has("sat-review")
  ? React.lazy(() => import("./sat/Review.jsx"))
  : student
    ? React.lazy(() => import("./App.jsx"))
    : React.lazy(() => import("./website/Homepage.jsx"));

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <pre style={{ color: "red", padding: 20, fontSize: 12, whiteSpace: "pre-wrap" }}>
          {this.state.error.toString()}
          {"\n\n"}
          {this.state.error.stack}
        </pre>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <React.Suspense fallback={<div role="status" style={{ padding: 24, textAlign: "center", fontFamily: "system-ui", color: "CanvasText", background: "Canvas" }}>Opening AceBoard…</div>}>
        <Entry />
      </React.Suspense>
    </ErrorBoundary>
  </React.StrictMode>
);
