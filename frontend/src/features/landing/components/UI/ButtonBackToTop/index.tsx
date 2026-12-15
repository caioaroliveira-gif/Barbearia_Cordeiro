import { FaArrowUp } from "react-icons/fa";

export default function ButtonBackToTop() {
  return (
    <button onClick={() => {window.scrollTo(0, 0)}} className="bg-brass hover:bg-brass-light cursor-pointer p-4 rounded-full fixed right-2 bottom-2 ">
      <FaArrowUp />
    </button>
  );
}
