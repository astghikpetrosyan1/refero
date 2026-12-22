import * as React from 'react';
import { QuestionnaireItem, Questionnaire } from '../../../types/fhir';
import { Options } from '@helsenorge/form/components/radio-group';
import { Resources } from '../../../util/resources';
export interface SearchableDropdownFieldProps {
    id: string;
    label?: JSX.Element;
    subLabel?: JSX.Element;
    isRequired?: boolean;
    options: Array<Options>;
    selected?: string;
    placeholder?: string;
    onChange: (code: string) => void;
    onChangeValidator: (value: string | undefined) => boolean;
    errorMessage?: string;
    searchPlaceholder?: string;
    clearSearchLabel?: string;
    noResultsText?: string;
    helpButton?: JSX.Element;
    helpElement?: JSX.Element;
    onValidated?: (valid: boolean | undefined) => void;
    requiredLabel?: string;
    optionalLabel?: string;
    showRequiredLabel?: boolean;
    showOptionalLabel?: boolean;
}
interface State {
    isOpen: boolean;
    searchValue: string;
    activeIndex: number;
    isValid: boolean;
    validated: boolean;
}
export declare class SearchableDropdownField extends React.Component<SearchableDropdownFieldProps, State> {
    private wrapperRef;
    private toggleButtonRef;
    private searchInputRef;
    private listboxRef;
    constructor(props: SearchableDropdownFieldProps);
    componentDidMount(): void;
    componentWillUnmount(): void;
    componentDidUpdate(prevProps: SearchableDropdownFieldProps, prevState: State): void;
    validateField: () => Promise<void>;
    isValid: () => boolean;
    notifyValidated: () => void;
    getSelectedLabel: () => string | undefined;
    getFilteredOptions: () => Array<Options>;
    open: () => void;
    close: (returnFocusToToggle?: boolean) => void;
    handleToggleClick: () => void;
    handleOutsideClick: (event: MouseEvent) => void;
    handleSearchChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    handleClearSearch: () => void;
    handleSelectOption: (option: Options) => void;
    handleSearchKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    renderLabel: () => JSX.Element | null;
    render(): JSX.Element;
}
export interface Props {
    options?: Array<Options>;
    item: QuestionnaireItem;
    questionnaire?: Questionnaire;
    id?: string;
    handleChange: (code: string) => void;
    selected?: Array<string | undefined>;
    validateInput: (value: string | undefined) => boolean;
    resources?: Resources;
    renderDeleteButton: (className?: string) => JSX.Element | undefined;
    repeatButton: JSX.Element;
    oneToTwoColumn?: boolean;
    children?: JSX.Element;
    renderHelpButton: () => JSX.Element;
    renderHelpElement: () => JSX.Element;
    onRenderMarkdown?: (item: QuestionnaireItem, markdown: string) => string;
}
declare class SearchableDropdownView extends React.Component<Props, Record<string, never>> {
    render(): JSX.Element | null;
}
export default SearchableDropdownView;
