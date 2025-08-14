import React, { useEffect, useState } from 'react';
import { PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { Field, FieldSet, Button, Input, useStyles2, useTheme2 } from '@grafana/ui';
import { PanelDataErrorView } from '@grafana/runtime';
import Card from './Card';

interface Props extends PanelProps<{ baseUrl: string; newFolder: string }> {}

const getStyles = () => {
  return {
    wrapper: css`
      font-family: Open Sans;
      position: relative;
    `,
    section: css`
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: start;
      gap: 5px;
      width: 100%;
    `,
    inputStyle: css`
      input {
        padding: 10px;
      }
    `,
  };
};

type ImageType = {
  name: string;
  path: string;
  url: string;
};

type DataFolder = {
  name: string;
  images: ImageType[];
};

export const SimplePanel: React.FC<Props> = ({ options, data, width, height, fieldConfig, id }) => {
  const [error, setError] = useState('');
  const [dataImage, setDataImage] = useState<ImageType[]>([]);
  const [refresh, setRefresh] = useState(false);
  const BASE_URL = options.baseUrl;
  const NEW_FOLDER_NAME = options.newFolder;
  const theme = useTheme2();
  const styles = useStyles2(getStyles);

  useEffect(() => {
    if (!BASE_URL || !NEW_FOLDER_NAME) {
      return;
    }

    async function checkAndCreateFolder() {
      try {
        const checkResponse = await fetch(`${BASE_URL}/${NEW_FOLDER_NAME}`);
        if (checkResponse.ok) {
          const resData: DataFolder = await checkResponse.json();
          setDataImage(resData.images);
          return;
        }

        const createResponse = await fetch(BASE_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ folderName: NEW_FOLDER_NAME }),
        });

        if (!createResponse.ok) {
          setError('Не удалось создать папку');
        }
      } catch (e) {
        if (e instanceof Error) {
          console.error('Ошибка:', error);
          setError(e.message);
        }
      }
    }

    checkAndCreateFolder();
  }, [BASE_URL, NEW_FOLDER_NAME, error, refresh]);

  if (dataImage.length === 0) {
    return <PanelDataErrorView fieldConfig={fieldConfig} panelId={id} data={data} needsStringField />;
  }

  return (
    <div
      className={cx(
        styles.wrapper,
        css`
          width: ${width}px;
          height: ${height}px;
        `
      )}
    >
      <FieldSet label="Загруженные изображения">
        <div className={styles.section}>
          {dataImage.map((image) => (
            <Card key={image.name} url={BASE_URL} setRefresh={setRefresh} image={image} />
          ))}
        </div>
      </FieldSet>

      <form>
        <label>Добавить новое изображение</label>
        <Input
          name="file"
          type="file"
          placeholder="Выберите новое изображение для загрузки"
          className={styles.inputStyle}
        />
        <Button variant="primary">Save</Button>
      </form>
    </div>
  );
};
