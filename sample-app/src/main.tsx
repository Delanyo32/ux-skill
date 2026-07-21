import { createBrowserRouter, RouterProvider, Link, Outlet } from "react-router-dom";
import { Tasks } from "./pages/Tasks";
import { TaskDetail } from "./pages/TaskDetail";
import { NewTask } from "./pages/NewTask";

function Shell() {
  return (
    <div>
      <nav>
        <Link to="/tasks">Tasks</Link>
        <a href="/help">Help</a>
      </nav>
      <Outlet />
    </div>
  );
}

const router = createBrowserRouter([
  {
    element: <Shell />,
    children: [
      { path: "/tasks", element: <Tasks /> },
      { path: "/tasks/new", element: <NewTask /> },
      { path: "/tasks/:id", element: <TaskDetail /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
