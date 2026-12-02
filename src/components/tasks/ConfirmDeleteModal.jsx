import { Trash2 } from "lucide-react";
import Modal from "../ui/Modal";
import { useTask } from "../../hooks/useTask";

export default function ConfirmDeleteModal() {
  const { taskToDelete, confirmDelete, cancelDelete } = useTask();
  if (!taskToDelete) return null;

  return (
    <Modal onClose={cancelDelete} size="sm" labelledBy="delete-task-title">
      <div className="confirm-dialog-body">
        <span className="confirm-dialog-icon">
          <Trash2 size={21} />
        </span>
        <h2 id="delete-task-title">Delete this task?</h2>
        <p>
          <strong>“{taskToDelete.title}”</strong> will be permanently removed from
          this workspace. This action can’t be undone.
        </p>
      </div>
      <div className="confirm-dialog-actions">
        <button type="button" className="btn btn-light" onClick={cancelDelete}>
          Keep task
        </button>
        <button type="button" className="btn btn-danger" onClick={confirmDelete}>
          <Trash2 size={15} />
          Delete task
        </button>
      </div>
    </Modal>
  );
}
