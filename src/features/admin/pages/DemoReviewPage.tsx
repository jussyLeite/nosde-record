// src/features/dashboard/pages/SongReviewPage.tsx
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../../../services/api";
import styles from "../styles/SongReviewPage.module.css";
import type { Demo } from "../../../types/Demo";
import { updateDemoStatus } from "../../../services/demo.service";
import ConfirmStatusChangeDialog from "../component/ConfirmStatusChangeDialog";

export type DemoStatus = "PENDING" | "APPROVED" | "REJECTED";

export default function DemoReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [song, setSong] = useState<Demo | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpened, setIsDialoOpened] = useState(false);
  const [demoStatus, setDemoStatus] = useState<DemoStatus>('PENDING');

  useEffect(() => {
    async function fetchDemoDetails() {
      try {
        setLoading(true);
        const response = await api.get(`/demo/${id}`);

        console.log("RESPONSE");
        console.log(response.data);
        setSong(response.data.data || response.data);

      } catch (err) {
        setError("Não foi possível carregar os detalhes da música.");
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchDemoDetails();
  }, [id]);  

  const handleStatusChange = async (newStatus: DemoStatus, obs: string) => {
    if (!song) return;
    try {
      setUpdating(true);
     const response =   await updateDemoStatus(song.id, newStatus,obs);
      setSong((prev) => (prev ? { ...prev, status: newStatus } : null));
      console.log(response);
    } catch (err) {
      alert("Erro ao atualizar o estado da música.");
      console.log("Erro ao atualizar o estado da música.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className={styles.loading}>A carregar demos...</div>;
  if (error || !song) return <div className={styles.error}>{error || "Música não encontrada."}</div>;

  return (
    <div className={styles.container}>
      {/* Botão para voltar */}
      <button onClick={() => navigate(-1)} className={styles.backButton}>
        ← Voltar
      </button>

      {/* Cabeçalho Estilo Spotify com Degradé */}
      <div className={styles.heroHeader}>
        <img
          src={
             "/user-default.jpg"
          }
          alt={song.nomeArtistico}
           className={styles.coverImage}
        />
        <div className={styles.heroInfo}>
          <span className={`${styles.badge} ${styles[song.status.toLowerCase()]}`}>
            {song.status}
          </span>
          <h1 className={styles.songTitle}>{song.nomeArtistico}</h1>
          <p className={styles.heroMeta}>
            <strong>{song.nomeArtistico || "Artista Desconhecido"}</strong> • Género: {song.nomeArtistico} • Submetido em {new Date(song.createdAt).toLocaleDateString("pt-PT")}
          </p>
        </div>
      </div>

      {/* Barra de Ações Rápidas (Play e Estado Atual) */}
      <div className={styles.actionBar}>
        {song.audioUrl ? (
          <audio controls className={styles.audioPlayer}>
            <source
              src={`${song.audioUrl}`}
              type="audio/mpeg"
            />
            O seu navegador não suporta áudio.
          </audio>
        ) : (
          <span className={styles.noAudio}>Sem ficheiro de áudio anexado</span>
        )}
      </div>

      {/* Secção da Tabela / Lista de Moderação */}
      <div className={styles.contentSection}>
        <div className={styles.tableHeader}>
          <span>#</span>
          <span>Título</span>
          <span>Género</span>
          <span>Ações de Moderação</span>
        </div>

        <div className={styles.tableRow}>
          <span>1</span>
          <div className={styles.trackInfoCell}>
            <strong>{song.nomeArtistico}</strong>
            <span>{song.nomeArtistico || "Artista"}</span>
          </div>
          <span>None</span>
          
          {/* Botões de Alteração de Estado Diretos na Linha */}
         
          <div className={styles.moderationButtons}>
  {/* Botão APROVAR */}
  <button
    disabled={updating || song.status === 'APPROVED' || song.status === 'REJECTED'}
    onClick={() => {
      setIsDialoOpened(true);
      setDemoStatus("APPROVED");
    }}
    className={styles.btnApprove}
    title="Aprovar e Publicar"
  >
    Aprovar
  </button>

  {/* Botão REJEITAR */}
  <button
    disabled={updating || song.status === "REJECTED" || song.status === "APPROVED"}
    onClick={() => {
      setIsDialoOpened(true);
      setDemoStatus("REJECTED");
    }}
    className={styles.btnReject}
    title="Rejeitar"
  >
    Rejeitar
  </button>

  {/* Botão PENDENTE */}
  <button
    disabled={updating || song.status === "PENDING" || song.status === "APPROVED" || song.status === "REJECTED"}
    onClick={() => {
      setIsDialoOpened(true);
      setDemoStatus("PENDING");
    }}
    className={styles.btnProcess}
    title="Colocar em Processamento"
  >
    Pendente
  </button>
</div>
        </div>
      </div>

      <ConfirmStatusChangeDialog
       open={isDialogOpened}
       onClose={()=> setIsDialoOpened(false)}
       loading={updating}
       demoStatus={demoStatus}
       onStatusUpdate={handleStatusChange}
      />
    </div>
  );
}