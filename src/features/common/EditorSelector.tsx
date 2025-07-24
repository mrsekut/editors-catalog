import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { EDITOR_OPTIONS } from './types.js';
import type { EditorType } from './types.js';

type Props = {
  value: EditorType;
  onChange: (value: EditorType) => void;
};

export const EditorSelector = ({ value, onChange }: Props) => {
  return (
    <div className="w-64 mb-4">
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="エディタを選択" />
        </SelectTrigger>
        <SelectContent>
          {EDITOR_OPTIONS.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
