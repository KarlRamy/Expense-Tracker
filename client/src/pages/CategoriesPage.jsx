import Icon from '../components/Icon.jsx'

function CategoryGroup({ categories, type }) {
  const items = categories.filter((category) => category.type === type)

  return (
    <section className="panel category-panel">
      <div className="panel-heading">
        <div>
          <h2>{type === 'EXPENSE' ? 'Expenses' : 'Income'}</h2>
          <p>{items.length} categories</p>
        </div>
        <span className={`category-count ${type.toLowerCase()}`}>{items.length}</span>
      </div>
      <div className="category-list">
        {items.map((category, index) => (
          <div className="category-row" key={category._id}>
            <span className={`category-swatch swatch-${index % 6}`}>
              <Icon name={type === 'INCOME' ? 'income' : 'tag'} size={16} />
            </span>
            <span className="category-row-name">{category.name}</span>
            <span className={`category-kind ${category.userId ? 'custom-kind' : ''}`}>
              {category.userId ? 'Custom' : 'Default'}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function CategoriesPage({ categories, onAddCategory }) {
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="form-kicker">ORGANIZE YOUR MONEY</span>
          <h1>Categories</h1>
          <p>Give every transaction a place to belong.</p>
        </div>
        <button className="button button-primary" onClick={onAddCategory}>
          <Icon name="plus" size={18} /> New category
        </button>
      </div>
      <div className="categories-intro">
        <div className="category-intro-icon"><Icon name="tag" size={20} /></div>
        <div>
          <strong>Make it personal.</strong>
          <p>Create categories that make sense for your life. Your custom categories are only visible to you.</p>
        </div>
      </div>
      <div className="category-columns">
        <CategoryGroup categories={categories} type="EXPENSE" />
        <CategoryGroup categories={categories} type="INCOME" />
      </div>
    </>
  )
}
