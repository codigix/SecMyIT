import { useRef, useState } from 'react';
import Icon from '../../../components/ui/Icon';
import { MAX_FILE_BYTES, formatBytes, readFileAsAttachment } from '../utils/fileReader';

/** Drop-zone style file picker. value: { name, size, dataUrl } | null */
export default function AttachmentField({ label, value, onChange, error, required, span, accept = '.pdf,.png,.jpg,.jpeg', hint = 'PDF or image, up to 2 MB' }) {
  const input = useRef(null);
  const [localError, setLocalError] = useState('');

  const pick = async (file) => {
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) return setLocalError('File must be 2 MB or smaller');
    setLocalError('');
    onChange(await readFileAsAttachment(file));
    return undefined;
  };

  const message = localError || error;

  return (
    <div className={`field ${message ? 'field--error' : ''}`} style={span ? { gridColumn: `span ${span}` } : undefined}>
      {label && (
        <span className="field__label">
          {label}
          {required && <b className="field__req"> *</b>}
        </span>
      )}
      {value ? (
        <div className="attach attach--filled">
          <Icon name="paperclip" size={16} />
          <span className="attach__name">{value.name}</span>
          <small>{formatBytes(value.size)}</small>
          <button type="button" className="attach__remove" onClick={() => onChange(null)} aria-label="Remove file">
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : (
        <button type="button" className="attach" onClick={() => input.current?.click()}>
          <Icon name="upload" size={17} />
          <span>Click to upload</span>
          <small>{hint}</small>
        </button>
      )}
      <input ref={input} type="file" accept={accept} hidden onChange={(e) => pick(e.target.files?.[0])} />
      {message && <span className="field__msg">{message}</span>}
    </div>
  );
}

/** Download link for a stored attachment (detail views). */
export function AttachmentLink({ file }) {
  if (!file) return <span className="muted">No file attached</span>;
  return file.dataUrl ? (
    <a className="attach-link" href={file.dataUrl} download={file.name}>
      <Icon name="paperclip" size={14} /> {file.name} <small>({formatBytes(file.size)})</small>
    </a>
  ) : (
    <span className="attach-link"><Icon name="paperclip" size={14} /> {file.name}</span>
  );
}
