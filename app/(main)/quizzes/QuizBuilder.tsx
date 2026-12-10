'use client'
import Input from '@/components/ui/input';
import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

type Option = {
  id: string;
  text: string;
  isOther?: boolean;
};

type QuestionType = 'radio' | 'checkbox' | 'yesno';

type Question = {
  questionTitle: string;
  type: string;
  choices: Option[];
};

interface QstArg {
  id?: number;
  onChange?: (data: Question) => void;
}

export default function QuestionBuilder({ id, onChange }: QstArg) {
  const [questionType, setQuestionType] = useState<QuestionType>('radio');
  const [title, setTitle] = useState('question');

  const [options, setOptions] = useState<Option[]>([
    { id: '1', text: 'Item 1' },
    { id: '2', text: 'Item 2' },
  ]);

  const [hasOther, setHasOther] = useState(false);

  useEffect(() => {
    onChange?.({ questionTitle: title, type: questionType, choices: options });
  }, [title, questionType, options]);

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as QuestionType;
    setQuestionType(newType);

    if (newType === 'yesno') {
      setOptions([
        { id: '1', text: 'Yes' },
        { id: '2', text: 'No' },
      ]);
      setHasOther(false);
    } else {
      if (questionType === 'yesno') {
        setOptions([
          { id: '1', text: 'Item 1' },
          { id: '2', text: 'Item 2' },
        ]);
      }
    }
  };

  const handleTextChange = (id: string, newText: string) => {
    setOptions(options.map(opt => opt.id === id ? { ...opt, text: newText } : opt));
  };

  const removeOption = (id: string) => {
    setOptions(options.filter(opt => opt.id !== id));
  };

  const addOption = (ele?: any) => {
    const newId = Date.now().toString();
    const newNumber = options.length + 1;

    if (ele !== "Other")
      setOptions([...options, { id: newId, text: `Item ${newNumber}` }]);
    else
      setOptions([...options, { id: newId, text: ele }]);
  };

  const toggleOther = () => {
    setHasOther(!hasOther);
    addOption("Other");
  };

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 sm:p-6 w-full min-w-0 transition-all hover:border-gray-200">

      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center mb-5 gap-3">
        <Input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter your question here..."
          className="text-sm sm:text-base font-semibold border-gray-200 bg-gray-50/60 hover:bg-gray-50 focus:bg-white transition-all py-2 px-3.5 rounded-xl w-full sm:max-w-lg"
        />

        <select
          value={questionType}
          onChange={handleTypeChange}
          className="bg-gray-50 border border-gray-200 text-xs sm:text-sm font-semibold text-title rounded-xl px-3.5 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer w-full sm:w-auto transition-all"
        >
          <option value="radio">Single Choice</option>
          <option value="checkbox">Multiple Choice</option>
          <option value="yesno">Yes / No</option>
        </select>
      </div>

      <div className="space-y-2 ml-1 sm:ml-2">
        {options.filter(opt => opt.text !== "Other").map((option) => (
          <div key={option.id} className="flex items-center gap-2.5 group rounded-xl px-2.5 py-1.5 hover:bg-gray-50/80 transition-colors">
            {questionType !== 'yesno' && (
              <button
                type="button"
                onClick={() => removeOption(option.id)}
                className="shrink-0 p-1 text-secondary/60 hover:text-danger hover:bg-red-50 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                title="Remove option"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}

            <div className="shrink-0 text-gray-300">
              {questionType === 'radio' || questionType === 'yesno' ? (
                <div className="w-4 h-4 rounded-full border-2 border-gray-300 bg-white" />
              ) : (
                <div className="w-4 h-4 rounded border-2 border-gray-300 bg-white" />
              )}
            </div>

            <Input
              type="text"
              value={option.text}
              onChange={(e) => handleTextChange(option.id, e.target.value)}
              readOnly={questionType === 'yesno'}
              className={`grow border-none outline-none text-sm py-1 px-2 border-b border-transparent focus:border-primary hover:bg-transparent transition-colors ${questionType === 'yesno' ? 'cursor-default text-secondary' : 'text-title'}`}
            />
          </div>
        ))}

        {hasOther && questionType !== 'yesno' && (
          <div className="flex items-center gap-2.5 group rounded-xl px-2.5 py-1.5 hover:bg-gray-50/80 transition-colors">
            <button
              type="button"
              onClick={toggleOther}
              className="shrink-0 p-1 text-secondary/60 hover:text-danger hover:bg-red-50 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <div className="shrink-0 text-gray-300">
              {questionType === 'radio' ? <div className="w-4 h-4 rounded-full border-2 border-gray-300 bg-white" /> : <div className="w-4 h-4 rounded border-2 border-gray-300 bg-white" />}
            </div>
            <span className="text-sm py-1 px-2 text-secondary font-medium">Other</span>
          </div>
        )}
      </div>

      {questionType !== 'yesno' && (
        <div className="ml-4 sm:ml-6 mt-4 flex flex-wrap items-center gap-3 text-xs sm:text-sm">
          {options.length < 5 && (
            <button
              type="button"
              onClick={addOption}
              className="inline-flex items-center gap-1.5 text-primary hover:text-primary-hover font-semibold cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add option</span>
            </button>
          )}

          {!hasOther && (
            <>
              {options.length < 5 && <span className="text-gray-200">|</span>}
              <button
                type="button"
                onClick={toggleOther}
                className="text-primary hover:text-primary-hover font-semibold hover:underline transition-colors"
              >
                Add &quot;Other&quot;
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

