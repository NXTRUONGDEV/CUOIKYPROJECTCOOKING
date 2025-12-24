import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

/**
 * Hook to manage favorite status
 * Usage: const { isFavorite, toggleFavorite, loading } = useFavorite(recipeId, userId);
 */
export const useFavorite = (recipeId, userId) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Check if recipe is favorited
  useEffect(() => {
    const checkFavorite = async () => {
      try {
        const response = await axios.get(`${API_BASE}/favorites/check`, {
          params: { userId, recipeId },
        });
        setIsFavorite(response.data.isFavorite);
      } catch (err) {
        console.error('Error checking favorite:', err);
        setError(err.message);
      }
    };

    if (userId && recipeId) {
      checkFavorite();
    }
  }, [recipeId, userId]);

  // Toggle favorite
  const toggleFavorite = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE}/favorites/toggle/${recipeId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setIsFavorite(response.data.isFavorite);
      return response.data;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || 'Failed to toggle favorite';
      setError(errorMsg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    isFavorite,
    toggleFavorite,
    loading,
    error,
  };
};

/**
 * Heart Button Component
 * Shows filled heart if favorited, outline if not
 */
export const FavoriteButton = ({ recipeId, userId }) => {
  const { isFavorite, toggleFavorite, loading, error } = useFavorite(
    recipeId,
    userId
  );

  const handleClick = async () => {
    try {
      await toggleFavorite();
    } catch (err) {
      alert(error || 'Error updating favorite');
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <button
        onClick={handleClick}
        disabled={loading}
        style={{
          background: 'none',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontSize: '28px',
          padding: '8px',
          transition: 'transform 0.2s',
          opacity: loading ? 0.6 : 1,
        }}
        onMouseEnter={(e) => {
          if (!loading) e.target.style.transform = 'scale(1.2)';
        }}
        onMouseLeave={(e) => {
          e.target.style.transform = 'scale(1)';
        }}
        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        {isFavorite ? '❤️' : '🤍'}
      </button>
      {error && <span style={{ color: 'red', fontSize: '12px' }}>{error}</span>}
    </div>
  );
};

/**
 * Recipe Detail Page Example
 */
export const RecipeDetailPage = ({ recipeId }) => {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem('userId');
  const { isFavorite, toggleFavorite } = useFavorite(recipeId, userId);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const response = await axios.get(`${API_BASE}/recipes/${recipeId}`);
        setRecipe(response.data);
      } catch (err) {
        console.error('Error fetching recipe:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [recipeId]);

  if (loading) return <div>Loading...</div>;
  if (!recipe) return <div>Recipe not found</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h1>{recipe.title}</h1>
        <FavoriteButton recipeId={recipeId} userId={userId} />
      </div>

      {recipe.image && (
        <img
          src={recipe.image}
          alt={recipe.title}
          style={{
            width: '100%',
            maxHeight: '400px',
            objectFit: 'cover',
            borderRadius: '8px',
            marginBottom: '20px',
          }}
        />
      )}

      <p>{recipe.description}</p>

      <h2>Ingredients</h2>
      <ul>
        {recipe.ingredients &&
          recipe.ingredients.map((ing, idx) => <li key={idx}>{ing}</li>)}
      </ul>

      <h2>Instructions</h2>
      <ol>
        {recipe.steps &&
          recipe.steps.map((step, idx) => <li key={idx}>{step}</li>)}
      </ol>

      <p>
        <strong>Time:</strong> {recipe.time} minutes
      </p>
      <p>
        <strong>Difficulty:</strong> {recipe.difficulty}
      </p>
    </div>
  );
};

/**
 * My Favorites Page
 */
export const MyFavoritesPage = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const userId = localStorage.getItem('userId');
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${API_BASE}/favorites/${userId}?page=${page}&limit=10`
        );

        setFavorites(response.data.data);
        setTotalPages(response.data.pagination.pages);
      } catch (err) {
        console.error('Error fetching favorites:', err);
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchFavorites();
    }
  }, [userId, page]);

  const handleRemove = async (recipeId) => {
    try {
      await axios.delete(`${API_BASE}/favorites/${recipeId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Remove from local state
      setFavorites(favorites.filter((fav) => fav.recipe._id !== recipeId));
    } catch (err) {
      alert('Error removing favorite: ' + err.message);
    }
  };

  if (loading) return <div>Loading favorites...</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h1>My Favorite Recipes</h1>

      {favorites.length === 0 ? (
        <p style={{ color: '#666', fontSize: '16px' }}>
          You haven't added any favorites yet!
        </p>
      ) : (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '30px',
            }}
          >
            {favorites.map((favorite) => (
              <div
                key={favorite._id}
                style={{
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  transition: 'transform 0.2s',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {favorite.recipe.image && (
                  <img
                    src={favorite.recipe.image}
                    alt={favorite.recipe.title}
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover',
                    }}
                  />
                )}

                <div style={{ padding: '15px' }}>
                  <h3 style={{ margin: '0 0 10px 0' }}>
                    {favorite.recipe.title}
                  </h3>

                  <p
                    style={{
                      margin: '0 0 10px 0',
                      color: '#666',
                      fontSize: '14px',
                      height: '40px',
                      overflow: 'hidden',
                    }}
                  >
                    {favorite.recipe.description}
                  </p>

                  {favorite.recipe.author && (
                    <p style={{ margin: '0 0 10px 0', fontSize: '12px' }}>
                      By <strong>{favorite.recipe.author.name}</strong>
                    </p>
                  )}

                  <p style={{ margin: '0 0 15px 0', color: '#999', fontSize: '12px' }}>
                    ⏱️ {favorite.recipe.time} min • 📊 {favorite.recipe.difficulty}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      gap: '10px',
                    }}
                  >
                    <button
                      onClick={() =>
                        window.location.href = `/detail/${favorite.recipe._id}`
                      }
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#667eea',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: '600',
                      }}
                    >
                      View Recipe
                    </button>

                    <button
                      onClick={() => handleRemove(favorite.recipe._id)}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: '#ff6b6b',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px',
                      }}
                      title="Remove from favorites"
                    >
                      ❌
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    style={{
                      padding: '8px 12px',
                      backgroundColor: page === pageNum ? '#667eea' : '#f0f0f0',
                      color: page === pageNum ? 'white' : 'black',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: page === pageNum ? 'bold' : 'normal',
                    }}
                  >
                    {pageNum}
                  </button>
                )
              )}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

/**
 * Recipe Card Component with Favorite Button
 * Can be used in grid layouts
 */
export const RecipeCard = ({ recipe, userId }) => {
  return (
    <div
      style={{
        border: '1px solid #ddd',
        borderRadius: '8px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      }}
    >
      <div style={{ position: 'relative' }}>
        {recipe.image && (
          <img
            src={recipe.image}
            alt={recipe.title}
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
            }}
          />
        )}

        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
          }}
        >
          <FavoriteButton recipeId={recipe._id} userId={userId} />
        </div>
      </div>

      <div style={{ padding: '15px' }}>
        <h3 style={{ margin: '0 0 8px 0' }}>{recipe.title}</h3>
        <p style={{ margin: '0 0 10px 0', color: '#666', fontSize: '14px' }}>
          {recipe.description?.substring(0, 60)}...
        </p>

        {recipe.author && (
          <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#999' }}>
            By {recipe.author.name}
          </p>
        )}

        <button
          onClick={() =>
            window.location.href = `/detail/${recipe._id}`
          }
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: '600',
          }}
        >
          View Recipe
        </button>
      </div>
    </div>
  );
};

export default {
  useFavorite,
  FavoriteButton,
  RecipeDetailPage,
  MyFavoritesPage,
  RecipeCard,
};
