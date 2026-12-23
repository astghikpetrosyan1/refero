import * as React from 'react';

import { Collapse } from 'react-collapse';

import { QuestionnaireItem, Questionnaire } from '../../../types/fhir';

import Icon from '@helsenorge/designsystem-react/components/Icons';
import ChevronDown from '@helsenorge/designsystem-react/components/Icons/ChevronDown';
import X from '@helsenorge/designsystem-react/components/Icons/X';
import Validation from '@helsenorge/form/components/form/validation';
import ValidationError from '@helsenorge/form/components/form/validation-error';
import { Label as FormLabel } from '@helsenorge/form/components/label';
import { Options } from '@helsenorge/form/components/radio-group';

import { getValidationTextExtension, getPlaceholder } from '../../../util/extension';
import { isRequired, getId, getSublabelText } from '../../../util/index';
import { Resources } from '../../../util/resources';
import { matchesSearchTokens } from '../../../util/search-match';
import Label from '../label';
import SubLabel from '../sublabel';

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

  // Injected by @helsenorge/form's Validation when this component is its child.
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

/**
 * The actual form field, registered with @helsenorge/form's Form via Validation (validateField/
 * isValid are called by Form on submit). Renders a custom button + listbox instead of a native
 * <select>, so a search field can filter the option list: a native <select> can't host a search
 * field once it opens the OS picker on small screens, which is why this isn't built on SafeSelect.
 */
export class SearchableDropdownField extends React.Component<SearchableDropdownFieldProps, State> {
  private wrapperRef: React.RefObject<HTMLDivElement> = React.createRef();
  private toggleButtonRef: React.RefObject<HTMLButtonElement> = React.createRef();
  private searchInputRef: React.RefObject<HTMLInputElement> = React.createRef();
  private listboxRef: React.RefObject<HTMLUListElement> = React.createRef();

  constructor(props: SearchableDropdownFieldProps) {
    super(props);
    this.state = {
      isOpen: false,
      searchValue: '',
      activeIndex: 0,
      isValid: true,
      validated: false,
    };
  }

  componentDidMount(): void {
    document.addEventListener('mousedown', this.handleOutsideClick);
    this.setState({ isValid: this.props.onChangeValidator(this.props.selected) });
  }

  componentWillUnmount(): void {
    document.removeEventListener('mousedown', this.handleOutsideClick);
  }

  componentDidUpdate(prevProps: SearchableDropdownFieldProps, prevState: State): void {
    if (prevProps.selected !== this.props.selected) {
      this.setState({ isValid: this.props.onChangeValidator(this.props.selected) });
    }
    if (!prevState.isOpen && this.state.isOpen) {
      this.searchInputRef.current?.focus();
    }
    if (this.state.isOpen && prevState.activeIndex !== this.state.activeIndex) {
      const activeElement = this.listboxRef.current?.children[this.state.activeIndex] as HTMLElement | undefined;
      activeElement?.scrollIntoView({ block: 'nearest' });
    }
    if (prevState.isValid !== this.state.isValid) {
      this.notifyValidated();
    }
  }

  // Called by @helsenorge/form's Form component on submit.
  validateField = (): Promise<void> => {
    return new Promise<void>(resolve => {
      const isValid = this.props.onChangeValidator(this.props.selected);
      this.setState({ isValid, validated: true }, resolve);
    });
  };

  // Called by @helsenorge/form's Form component to check submit-readiness.
  isValid = (): boolean => {
    return this.state.isValid;
  };

  notifyValidated = (): void => {
    if (this.props.onValidated) {
      this.props.onValidated(this.state.isValid);
    }
  };

  getSelectedLabel = (): string | undefined => {
    const { selected, options } = this.props;
    if (!selected) {
      return undefined;
    }
    return options.find(option => option.type === selected)?.label;
  };

  getFilteredOptions = (): Array<Options> => {
    return this.props.options.filter(option => matchesSearchTokens(option.label, this.state.searchValue));
  };

  open = (): void => {
    this.setState({ isOpen: true, searchValue: '', activeIndex: 0 });
  };

  close = (returnFocusToToggle = true): void => {
    this.setState({ isOpen: false });
    if (returnFocusToToggle) {
      this.toggleButtonRef.current?.focus();
    }
  };

  handleToggleClick = (): void => {
    if (this.state.isOpen) {
      this.close();
    } else {
      this.open();
    }
  };

  handleOutsideClick = (event: MouseEvent): void => {
    if (this.state.isOpen && this.wrapperRef.current && event.target instanceof Node && !this.wrapperRef.current.contains(event.target)) {
      this.close(false);
    }
  };

  handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    this.setState({ searchValue: event.target.value, activeIndex: 0 });
  };

  handleClearSearch = (): void => {
    this.setState({ searchValue: '', activeIndex: 0 });
    this.searchInputRef.current?.focus();
  };

  handleSelectOption = (option: Options): void => {
    this.props.onChange(option.type);
    this.close();
  };

  handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    const filteredOptions = this.getFilteredOptions();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.setState(prevState => ({ activeIndex: Math.min(prevState.activeIndex + 1, filteredOptions.length - 1) }));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.setState(prevState => ({ activeIndex: Math.max(prevState.activeIndex - 1, 0) }));
        break;
      case 'Home':
        event.preventDefault();
        this.setState({ activeIndex: 0 });
        break;
      case 'End':
        event.preventDefault();
        this.setState({ activeIndex: filteredOptions.length - 1 });
        break;
      case 'Enter': {
        event.preventDefault();
        const activeOption = filteredOptions[this.state.activeIndex];
        if (activeOption) {
          this.handleSelectOption(activeOption);
        }
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      default:
        break;
    }
  };

  renderLabel = (): JSX.Element | null => {
    const { label, isRequired: required, requiredLabel, showRequiredLabel, optionalLabel, showOptionalLabel, subLabel, helpButton, id } =
      this.props;
    if (label === undefined) {
      return null;
    }
    const labelText = (
      <React.Fragment>
        {label}
        {required && requiredLabel && showRequiredLabel ? <em> {requiredLabel}</em> : ''}
        {!required && optionalLabel && showOptionalLabel ? <em> {optionalLabel}</em> : ''}
      </React.Fragment>
    );
    return <FormLabel labelText={labelText} htmlFor={id} sublabelText={subLabel} helpButton={helpButton} />;
  };

  render(): JSX.Element {
    const { id, options, selected, placeholder, errorMessage, searchPlaceholder, clearSearchLabel, noResultsText } = this.props;
    const selectedLabel = this.getSelectedLabel();
    const filteredOptions = this.getFilteredOptions();
    const labelId = `${id}-label`;
    const listboxId = `${id}-listbox`;
    const wrapperClasses = 'mol_validation' + (this.state.validated && !this.state.isValid ? ' mol_validation--active' : '');

    return (
      <div className={wrapperClasses} id={`${id}-wrapper`} ref={this.wrapperRef}>
        <ValidationError isValid={!this.state.validated || this.state.isValid} error={errorMessage} />
        <span id={labelId}>{this.renderLabel()}</span>
        {this.props.helpElement ? this.props.helpElement : null}
        <div className="page_refero__searchable_dropdown">
          <button
            type="button"
            ref={this.toggleButtonRef}
            id={id}
            className="atom_select__select page_refero__searchable_dropdown__toggle"
            aria-haspopup="listbox"
            aria-expanded={this.state.isOpen}
            aria-labelledby={labelId}
            aria-required={this.props.isRequired}
            onClick={this.handleToggleClick}
          >
            <span className="page_refero__searchable_dropdown__toggle_text">{selectedLabel || placeholder}</span>
            <Icon svgIcon={ChevronDown} />
          </button>
          {this.state.isOpen && (
            <div className="page_refero__searchable_dropdown__panel">
              <div className="page_refero__searchable_dropdown__search">
                <input
                  ref={this.searchInputRef}
                  type="text"
                  className="atom_input page_refero__searchable_dropdown__search_input"
                  value={this.state.searchValue}
                  onChange={this.handleSearchChange}
                  onKeyDown={this.handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  aria-controls={listboxId}
                  autoComplete="off"
                />
                {this.state.searchValue && (
                  <button
                    type="button"
                    className="page_refero__searchable_dropdown__clear"
                    onClick={this.handleClearSearch}
                    aria-label={clearSearchLabel}
                  >
                    <Icon svgIcon={X} />
                  </button>
                )}
              </div>
              <ul ref={this.listboxRef} role="listbox" id={listboxId} aria-labelledby={labelId} className="page_refero__searchable_dropdown__options">
                {filteredOptions.length === 0 && (
                  <li className="page_refero__searchable_dropdown__no_results">{noResultsText?.replace('{0}', this.state.searchValue)}</li>
                )}
                {filteredOptions.map((option, index) => (
                  <li
                    key={option.type}
                    role="option"
                    aria-selected={option.type === selected}
                    className={
                      'page_refero__searchable_dropdown__option' +
                      (index === this.state.activeIndex ? ' page_refero__searchable_dropdown__option--active' : '')
                    }
                    onMouseDown={(): void => this.handleSelectOption(option)}
                  >
                    {option.label}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    );
  }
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

/**
 * Drop-in replacement for DropdownView: same FHIR Choice/answerOption contract, same
 * @helsenorge/form Validation wiring, but renders SearchableDropdownField instead of SafeSelect.
 */
class SearchableDropdownView extends React.Component<Props, Record<string, never>> {
  render(): JSX.Element | null {
    const {
      options,
      item,
      questionnaire,
      id,
      handleChange,
      selected,
      validateInput,
      resources,
      children,
      repeatButton,
      renderDeleteButton,
      renderHelpButton,
      renderHelpElement,
      onRenderMarkdown,
      ...other
    } = this.props;
    if (!options) {
      return null;
    }
    const subLabelText = getSublabelText(item, onRenderMarkdown, questionnaire, resources);
    const placeholder = getPlaceholder(item) || resources?.selectDefaultPlaceholder;

    return (
      <div className="page_refero__component page_refero__component_choice page_refero__component_choice_searchable_dropdown">
        <Collapse isOpened>
          <Validation {...other}>
            <SearchableDropdownField
              id={getId(id)}
              label={<Label item={item} onRenderMarkdown={onRenderMarkdown} questionnaire={questionnaire} resources={resources} />}
              subLabel={subLabelText ? <SubLabel subLabelText={subLabelText} /> : undefined}
              isRequired={isRequired(item)}
              options={options}
              selected={selected ? selected[0] : undefined}
              placeholder={placeholder}
              onChange={handleChange}
              onChangeValidator={validateInput}
              errorMessage={getValidationTextExtension(item)}
              searchPlaceholder={resources?.searchableDropdownSearchPlaceholder}
              clearSearchLabel={resources?.searchableDropdownClearSearch}
              noResultsText={resources?.autosuggestNoSuggestions}
              helpButton={renderHelpButton()}
              helpElement={renderHelpElement()}
            />
          </Validation>
          {renderDeleteButton('page_refero__deletebutton--margin-top')}
          {repeatButton}
          {children ? <div className="nested-fieldset nested-fieldset--full-height">{children}</div> : null}
        </Collapse>
      </div>
    );
  }
}

export default SearchableDropdownView;
