import { Link } from "react-router-dom";

const RecipeCard = ({ recipe, onDelete }) => {
  return (
    <div style={{ border: "1px solid #ddd", margin: 10, padding: 10 }}>
      <h4>{recipe.title}</h4>
      <p>{recipe.description}</p>

      <Link to={`/chef/edit/${recipe._id}`}>
        <button>Sửa</button>
      </Link>

      <button onClick={() => onDelete(recipe._id)}>Xóa</button>
    </div>
  );
};

export default RecipeCard;
