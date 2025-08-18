import React, { useCallback, useEffect, useState } from 'react';
import { PanelProps } from '@grafana/data';
import { css, cx } from '@emotion/css';
import { FieldSet, Button, useStyles2 } from '@grafana/ui';
import { PanelDataErrorView } from '@grafana/runtime';
import Card from './Card';
import { Form } from './Form';

interface Props extends PanelProps<{ baseUrl: string; newFolder: string }> {}

interface ImageType {
  name: string;
  path: string;
  url: string;
}

interface DataFolder {
  name: string;
  images: ImageType[];
}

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
  };
};

const SimplePanelComponent: React.FC<Props> = ({ options, data, width, height, fieldConfig, id }) => {
  const [error, setError] = useState('');
  const [dataImage, setDataImage] = useState<ImageType[]>([]);
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const BASE_URL = options.baseUrl;
  const NEW_FOLDER_NAME = options.newFolder;
  const styles = useStyles2(getStyles);
  // const theme = useTheme2();

  const simulateKeyV = useCallback(() => {
    const keyEvent = new KeyboardEvent('keydown', {
      key: 'v',
      keyCode: 86,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(keyEvent);
  }, []);

  useEffect(() => {
    if (!BASE_URL || !NEW_FOLDER_NAME) {
      return;
    }

    const checkAndCreateFolder = async () => {
      setIsLoading(true);
      try {
        const checkResponse = await fetch(`${BASE_URL}/${NEW_FOLDER_NAME}`);
        if (checkResponse.ok) {
          const resData: DataFolder = await checkResponse.json();
          console.log(resData);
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
          console.error('Ошибка:', e.message);
          setError(e.message);
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAndCreateFolder();
  }, [BASE_URL, NEW_FOLDER_NAME, refresh]);

  console.log(dataImage);

  if (height < 100) {
    return (
      <Button
        onClick={() => {
          simulateKeyV();
        }}
      >
        Открыть менеджер изображений
      </Button>
    );
  }

  if (isLoading) {
    return <div>Загрузка изображений...</div>;
  }

  if (error) {
    return <PanelDataErrorView fieldConfig={fieldConfig} panelId={id} data={data} message={error} />;
  }

  console.log('width', width, 'height', height);

  return (
    height > 100 && (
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
            {dataImage.length > 0 ? (
              dataImage.map((image) => <Card key={image.name} url={BASE_URL} setRefresh={setRefresh} image={image} />)
            ) : (
              <div>Нет доступных изображений</div>
            )}
          </div>
        </FieldSet>
        <Form simulateKeyV={simulateKeyV} url={BASE_URL} setRefresh={setRefresh} folder={NEW_FOLDER_NAME} />
      </div>
    )
  );
};

export const SimplePanel = React.memo(SimplePanelComponent);
