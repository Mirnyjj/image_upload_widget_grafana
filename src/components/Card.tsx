import React, { Dispatch, SetStateAction } from 'react';
import TrashIcon from '../img/trash-bin-trash-svgrepo-com.svg';
import { css } from '@emotion/css';

type ImageType = {
  name: string;
  path: string;
  url: string;
};

type Props = {
  setRefresh: Dispatch<SetStateAction<boolean>>;
  url: string;
  image: ImageType;
};

const getStyles = () => {
  return {
    buttonTrash: css`
      position: relative;
      padding: 0;
      margin: 0;
      border: none;
      background-color: rgba(0, 0, 0, 0.01);
      cursor: pointer;
      transition: all 0.3s ease;
      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(79, 70, 229, 0.3);
      }

      &:active {
        transform: translateY(0);
      }

      &:focus {
        outline: none;
      }

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 5px;
        height: 5px;
        opacity: 0;
        border-radius: 100%;
        transform: scale(1, 1) translate(-50%, -50%);
        transform-origin: 50% 50%;
      }

      &:focus:not(:active)::after {
        animation: ripple 0.6s ease-out;
      }
    `,
    imageTrash: css`
      position: absolute;
      right: 5px;
      transform: translateY(-50px);
      background-image: red;
    `,
  };
};

export default function Card({ setRefresh, url, image }: Props) {
  const styles = getStyles();
  const url_obj = new URL(url);
  // console.log(`${url_obj.protocol}//${url_obj.host}${image.url}`);
  const URL_BASE = `${url_obj.protocol}//${url_obj.host}`;
  const urlImageMutation = `${url_obj.protocol}//${url_obj.host}${image.url}`;
  const onDeleteAttr = async () => {
    try {
      const response = await fetch(`${URL_BASE}/images/${image.path}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete attribute');
      }

      return await response.json();
    } catch (error) {
      console.error('Delete attribute failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    } finally {
      setRefresh((prev) => !prev);
    }
  };

  return (
    <div>
      <img
        src={urlImageMutation}
        width={100}
        height={100}
        alt="Изображение устройства, или объекта"
        style={{ borderRadius: '5px' }}
      />
      <button className={styles.buttonTrash} onClick={() => onDeleteAttr()}>
        <img src={TrashIcon} width={20} height={20} alt="Иконка удаления изображения" className={styles.imageTrash} />
      </button>
    </div>
  );
}
