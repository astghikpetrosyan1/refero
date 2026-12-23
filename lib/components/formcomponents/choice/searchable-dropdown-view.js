"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchableDropdownField = void 0;
const tslib_1 = require("tslib");
const React = tslib_1.__importStar(require("react"));
const react_collapse_1 = require("react-collapse");
const Icons_1 = tslib_1.__importDefault(require("@helsenorge/designsystem-react/components/Icons"));
const ChevronDown_1 = tslib_1.__importDefault(require("@helsenorge/designsystem-react/components/Icons/ChevronDown"));
const X_1 = tslib_1.__importDefault(require("@helsenorge/designsystem-react/components/Icons/X"));
const validation_1 = tslib_1.__importDefault(require("@helsenorge/form/components/form/validation"));
const validation_error_1 = tslib_1.__importDefault(require("@helsenorge/form/components/form/validation-error"));
const label_1 = require("@helsenorge/form/components/label");
const extension_1 = require("../../../util/extension");
const index_1 = require("../../../util/index");
const search_match_1 = require("../../../util/search-match");
const label_2 = tslib_1.__importDefault(require("../label"));
const sublabel_1 = tslib_1.__importDefault(require("../sublabel"));
class SearchableDropdownField extends React.Component {
    constructor(props) {
        super(props);
        this.wrapperRef = React.createRef();
        this.toggleButtonRef = React.createRef();
        this.searchInputRef = React.createRef();
        this.listboxRef = React.createRef();
        this.validateField = () => {
            return new Promise(resolve => {
                const isValid = this.props.onChangeValidator(this.props.selected);
                this.setState({ isValid, validated: true }, resolve);
            });
        };
        this.isValid = () => {
            return this.state.isValid;
        };
        this.notifyValidated = () => {
            if (this.props.onValidated) {
                this.props.onValidated(this.state.isValid);
            }
        };
        this.getSelectedLabel = () => {
            var _a;
            const { selected, options } = this.props;
            if (!selected) {
                return undefined;
            }
            return (_a = options.find(option => option.type === selected)) === null || _a === void 0 ? void 0 : _a.label;
        };
        this.getFilteredOptions = () => {
            return this.props.options.filter(option => (0, search_match_1.matchesSearchTokens)(option.label, this.state.searchValue));
        };
        this.open = () => {
            this.setState({ isOpen: true, searchValue: '', activeIndex: 0 });
        };
        this.close = (returnFocusToToggle = true) => {
            var _a;
            this.setState({ isOpen: false });
            if (returnFocusToToggle) {
                (_a = this.toggleButtonRef.current) === null || _a === void 0 ? void 0 : _a.focus();
            }
        };
        this.handleToggleClick = () => {
            if (this.state.isOpen) {
                this.close();
            }
            else {
                this.open();
            }
        };
        this.handleOutsideClick = (event) => {
            if (this.state.isOpen && this.wrapperRef.current && event.target instanceof Node && !this.wrapperRef.current.contains(event.target)) {
                this.close(false);
            }
        };
        this.handleSearchChange = (event) => {
            this.setState({ searchValue: event.target.value, activeIndex: 0 });
        };
        this.handleClearSearch = () => {
            var _a;
            this.setState({ searchValue: '', activeIndex: 0 });
            (_a = this.searchInputRef.current) === null || _a === void 0 ? void 0 : _a.focus();
        };
        this.handleSelectOption = (option) => {
            this.props.onChange(option.type);
            this.close();
        };
        this.handleSearchKeyDown = (event) => {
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
        this.renderLabel = () => {
            const { label, isRequired: required, requiredLabel, showRequiredLabel, optionalLabel, showOptionalLabel, subLabel, helpButton, id } = this.props;
            if (label === undefined) {
                return null;
            }
            const labelText = (React.createElement(React.Fragment, null,
                label,
                required && requiredLabel && showRequiredLabel ? React.createElement("em", null,
                    " ",
                    requiredLabel) : '',
                !required && optionalLabel && showOptionalLabel ? React.createElement("em", null,
                    " ",
                    optionalLabel) : ''));
            return React.createElement(label_1.Label, { labelText: labelText, htmlFor: id, sublabelText: subLabel, helpButton: helpButton });
        };
        this.state = {
            isOpen: false,
            searchValue: '',
            activeIndex: 0,
            isValid: true,
            validated: false,
        };
    }
    componentDidMount() {
        document.addEventListener('mousedown', this.handleOutsideClick);
        this.setState({ isValid: this.props.onChangeValidator(this.props.selected) });
    }
    componentWillUnmount() {
        document.removeEventListener('mousedown', this.handleOutsideClick);
    }
    componentDidUpdate(prevProps, prevState) {
        var _a, _b;
        if (prevProps.selected !== this.props.selected) {
            this.setState({ isValid: this.props.onChangeValidator(this.props.selected) });
        }
        if (!prevState.isOpen && this.state.isOpen) {
            (_a = this.searchInputRef.current) === null || _a === void 0 ? void 0 : _a.focus();
        }
        if (this.state.isOpen && prevState.activeIndex !== this.state.activeIndex) {
            const activeElement = (_b = this.listboxRef.current) === null || _b === void 0 ? void 0 : _b.children[this.state.activeIndex];
            activeElement === null || activeElement === void 0 ? void 0 : activeElement.scrollIntoView({ block: 'nearest' });
        }
        if (prevState.isValid !== this.state.isValid) {
            this.notifyValidated();
        }
    }
    render() {
        const { id, options, selected, placeholder, errorMessage, searchPlaceholder, clearSearchLabel, noResultsText } = this.props;
        const selectedLabel = this.getSelectedLabel();
        const filteredOptions = this.getFilteredOptions();
        const labelId = `${id}-label`;
        const listboxId = `${id}-listbox`;
        const wrapperClasses = 'mol_validation' + (this.state.validated && !this.state.isValid ? ' mol_validation--active' : '');
        return (React.createElement("div", { className: wrapperClasses, id: `${id}-wrapper`, ref: this.wrapperRef },
            React.createElement(validation_error_1.default, { isValid: !this.state.validated || this.state.isValid, error: errorMessage }),
            React.createElement("span", { id: labelId }, this.renderLabel()),
            this.props.helpElement ? this.props.helpElement : null,
            React.createElement("div", { className: "page_refero__searchable_dropdown" },
                React.createElement("button", { type: "button", ref: this.toggleButtonRef, id: id, className: "atom_select__select page_refero__searchable_dropdown__toggle", "aria-haspopup": "listbox", "aria-expanded": this.state.isOpen, "aria-labelledby": labelId, "aria-required": this.props.isRequired, onClick: this.handleToggleClick },
                    React.createElement("span", { className: "page_refero__searchable_dropdown__toggle_text" }, selectedLabel || placeholder),
                    React.createElement(Icons_1.default, { svgIcon: ChevronDown_1.default })),
                this.state.isOpen && (React.createElement("div", { className: "page_refero__searchable_dropdown__panel" },
                    React.createElement("div", { className: "page_refero__searchable_dropdown__search" },
                        React.createElement("input", { ref: this.searchInputRef, type: "text", className: "atom_input page_refero__searchable_dropdown__search_input", value: this.state.searchValue, onChange: this.handleSearchChange, onKeyDown: this.handleSearchKeyDown, placeholder: searchPlaceholder, "aria-label": searchPlaceholder, "aria-controls": listboxId, autoComplete: "off" }),
                        this.state.searchValue && (React.createElement("button", { type: "button", className: "page_refero__searchable_dropdown__clear", onClick: this.handleClearSearch, "aria-label": clearSearchLabel },
                            React.createElement(Icons_1.default, { svgIcon: X_1.default })))),
                    React.createElement("ul", { ref: this.listboxRef, role: "listbox", id: listboxId, "aria-labelledby": labelId, className: "page_refero__searchable_dropdown__options" },
                        filteredOptions.length === 0 && (React.createElement("li", { className: "page_refero__searchable_dropdown__no_results" }, noResultsText === null || noResultsText === void 0 ? void 0 : noResultsText.replace('{0}', this.state.searchValue))),
                        filteredOptions.map((option, index) => (React.createElement("li", { key: option.type, role: "option", "aria-selected": option.type === selected, className: 'page_refero__searchable_dropdown__option' +
                                (index === this.state.activeIndex ? ' page_refero__searchable_dropdown__option--active' : ''), onMouseDown: () => this.handleSelectOption(option) }, option.label)))))))));
    }
}
exports.SearchableDropdownField = SearchableDropdownField;
class SearchableDropdownView extends React.Component {
    render() {
        const _a = this.props, { options, item, questionnaire, id, handleChange, selected, validateInput, resources, children, repeatButton, renderDeleteButton, renderHelpButton, renderHelpElement, onRenderMarkdown } = _a, other = tslib_1.__rest(_a, ["options", "item", "questionnaire", "id", "handleChange", "selected", "validateInput", "resources", "children", "repeatButton", "renderDeleteButton", "renderHelpButton", "renderHelpElement", "onRenderMarkdown"]);
        if (!options) {
            return null;
        }
        const subLabelText = (0, index_1.getSublabelText)(item, onRenderMarkdown, questionnaire, resources);
        const placeholder = (0, extension_1.getPlaceholder)(item) || (resources === null || resources === void 0 ? void 0 : resources.selectDefaultPlaceholder);
        return (React.createElement("div", { className: "page_refero__component page_refero__component_choice page_refero__component_choice_searchable_dropdown" },
            React.createElement(react_collapse_1.Collapse, { isOpened: true },
                React.createElement(validation_1.default, Object.assign({}, other),
                    React.createElement(SearchableDropdownField, { id: (0, index_1.getId)(id), label: React.createElement(label_2.default, { item: item, onRenderMarkdown: onRenderMarkdown, questionnaire: questionnaire, resources: resources }), subLabel: subLabelText ? React.createElement(sublabel_1.default, { subLabelText: subLabelText }) : undefined, isRequired: (0, index_1.isRequired)(item), options: options, selected: selected ? selected[0] : undefined, placeholder: placeholder, onChange: handleChange, onChangeValidator: validateInput, errorMessage: (0, extension_1.getValidationTextExtension)(item), searchPlaceholder: resources === null || resources === void 0 ? void 0 : resources.searchableDropdownSearchPlaceholder, clearSearchLabel: resources === null || resources === void 0 ? void 0 : resources.searchableDropdownClearSearch, noResultsText: resources === null || resources === void 0 ? void 0 : resources.autosuggestNoSuggestions, helpButton: renderHelpButton(), helpElement: renderHelpElement() })),
                renderDeleteButton('page_refero__deletebutton--margin-top'),
                repeatButton,
                children ? React.createElement("div", { className: "nested-fieldset nested-fieldset--full-height" }, children) : null)));
    }
}
exports.default = SearchableDropdownView;
//# sourceMappingURL=searchable-dropdown-view.js.map