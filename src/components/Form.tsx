import { css } from '@emotion/css';
import { Button, Input } from '@grafana/ui';
import React, { useState } from 'react';

const getStyles = () => {
  return {
    inputStyle: css`
      input {
        padding: 10px;
      }
    `,
    buttonWrapper: css`
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    `,
    label: css`
      position: absolute;
      display: inline-block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      width: 270px;
      transform: translate(-170px, 24px);
      z-index: 2;
    `,
  };
};

type Props = {
  simulateKeyV: () => void;
  url: string;
  setRefresh: React.Dispatch<React.SetStateAction<boolean>>;
  folder: string;
};

export const Form = ({ simulateKeyV, url, setRefresh, folder }: Props) => {
  const styles = getStyles();
  const url_obj = new URL(url);
  const URL_BASE = `${url_obj.protocol}//${url_obj.host}`;
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const formAction = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (selectedFile) {
      const formData = new FormData();
      formData.append('image', selectedFile); // 'image' должно совпадать с именем поля в multer

      try {
        const response = await fetch(`${URL_BASE}/upload/${folder}`, {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          throw new Error(`Ошибка сервера: ${response.status}`);
        }

        const result = await response.json();
        setRefresh((prev) => !prev);
        console.log('Успешная загрузка:', result);
      } catch (error) {
        console.error('Ошибка загрузки:', error);
      }
    }
  };

  const handleFileChange = (event: React.SyntheticEvent) => {
    const target = event.target as typeof event.target & {
      files: File[];
    };
    if (target.files && target.files.length > 0) {
      setSelectedFile(target.files[0]);
    }
  };
  return (
    <form onSubmit={formAction}>
      <label>Добавить новое изображение</label>
      <label className={styles.label}>{selectedFile?.name}</label>
      <Input
        name="file"
        type="file"
        placeholder="Выберите новое изображение для загрузки"
        className={styles.inputStyle}
        onChange={handleFileChange}
      />
      <div className={styles.buttonWrapper}>
        <Button variant="primary" type="submit">
          Отправить изображение на сервер
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            simulateKeyV();
          }}
        >
          Закрыть
        </Button>
      </div>
    </form>
  );
};
