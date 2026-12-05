import { useState } from "react";
import "../styles/UploadSongDialog.css";
import type { CreateSongData } from "../../../types/CreateSongData";
import { toast } from "react-toastify";
import type { DemoStatus } from "../pages/DemoReviewPage";

interface ConfirmStatusChangeDialogProps {
  open: boolean;
  loading?: boolean;
  demoStatus: DemoStatus;
  onClose: () => void;
  onStatusUpdate: (
    newStatus: DemoStatus,
    obs: string
  ) => Promise<void>;
}

export default function ConfirmStatusChangeDialog({
  open,
  loading = false,
  demoStatus,
  onClose,
  onStatusUpdate,
}: ConfirmStatusChangeDialogProps) {

  const [title, setTitle] = useState("");
  const [obs, setObservation] =
    useState("");

  const [error, setError] =
    useState<string | null>(null);

 const [sucess, setSucess] = useState<string | null>(null);


  if (!open) {
    return null;
  }


  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {

    event.preventDefault();

    setError(null);


    /* =========================================
       VALIDAÇÕES
    ========================================= */

    setObservation(obs);
    console.log("Status");
    console.log(demoStatus);
    try {

        await onStatusUpdate(
            demoStatus,
            obs
        );

     /* await onUpload({
        title: title.trim(),
        genre: genre.trim(),
        description:
          description.trim(),

        cover,
        audio,
        
      });

      setSucess("Upload da musica feito com sucesso");
       toast.success(
      "Upload da musica feito com sucesso."
    );  */

     setSucess("Demo aprovada com sucesso");
       toast.success(
      "Demo aprovada com sucesso."
    );

    handleClose();
    } catch (error) {

      console.error(error);



      setError(
        "Não foi possível fazer o upload da música."
      );

        toast.error(
      "Não foi possível fazer o upload da música."
    );
    }
  };


  const handleClose = () => {

    if (loading) {
      return;
    }

    setTitle("");
    setObservation("");
    setError(null);
    setSucess(null);

    onClose();
  };

  function getWord()
  {
    if (demoStatus === 'APPROVED')
        return 'Confirmar a aprovação da demo. Após a aprovação, existe um prazo de 1 a 2 dias para a reversão; passado esse período, já não será possível reverter a ação e o usuário será notificado por e-mail.'
     if (demoStatus === 'REJECTED')
        return 'Confirma a rejeição da demo. Após rejeitar, não há forma para a reversão; o usuário será notificado por e-mail.'
     if (demoStatus === 'PENDING')
        return 'Confirmar a pendencia da demo. O usuário será notificado por e-mail.'
  } 


  return (
    <div
      className="upload-song-overlay"
      onMouseDown={handleClose}
    >

      <div
        className="upload-song-dialog"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >

        {/* =====================================
            HEADER
        ===================================== */}

        <div className="upload-song-header">

          <div>
            <h2>
              Confirmar estado da demo
            </h2>

           <p>
             { getWord() }
            </p>
          </div>


          <button
            type="button"
            className="upload-song-close"
            onClick={handleClose}
            disabled={loading}
          >
            ×
          </button>

        </div>


        {/* =====================================
            FORM
        ===================================== */}

        <form
          className="upload-song-form"
          onSubmit={handleSubmit}
        >

          {/* ===================================
              INFORMAÇÕES
          =================================== */}

          <section className="upload-song-section">

            <div className="upload-song-section-title">

              <h3>
                Informações da música
              </h3>

              <p>
                Preenche os dados principais
                da música.
              </p>

            </div>


            {/* Título */}

            <div className="upload-song-field">

              <label htmlFor="song-title">
                Título *
              </label>

              <input
                id="song-title"
                type="text"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                placeholder="Ex: Minha Música"
                disabled={loading}
              />

            </div>


            {/* Objs */}

            <div className="upload-song-field">

              <label htmlFor="song-description">
                Descrição
              </label>

              <textarea
                id="song-description"
                rows={4}
                value={obs}
                onChange={(event) =>
                  setObservation(
                    event.target.value
                  )
                }
                placeholder="Escreve uma breve descrição..."
                disabled={loading}
              />

            </div>

          </section>


          {/* ===================================
              ERROR
          =================================== */}

          {error && (
            <div className="upload-song-error">
              {error}
            </div>
          )}

           {error && (
            <div className="upload-song-success">
              {sucess}
            </div>
          )}


          {/* ===================================
              FOOTER
          =================================== */}

          <div className="upload-song-footer">

            <button
              type="button"
              className="upload-btn upload-btn-secondary"
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </button>


            <button
              type="submit"
              className="upload-btn upload-btn-primary"
              disabled={loading}
            >

              {loading
                ? "Salaver"
                : "Salvando..."}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}