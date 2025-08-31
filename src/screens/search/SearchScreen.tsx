import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FastImage from 'react-native-fast-image';
import {colors} from '../../constants/colors';
import {dimensions} from '../../constants/dimensions';
import {SearchService} from '../../services/SearchService';

const SearchScreen: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [trendingTags, setTrendingTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (searchQuery.length > 2) {
      performSearch();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const loadInitialData = async () => {
    try {
      const [recent, trending] = await Promise.all([
        SearchService.getRecentSearches(),
        SearchService.getTrendingTags(),
      ]);
      setRecentSearches(recent);
      setTrendingTags(trending);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const results = await SearchService.search(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      SearchService.addToRecentSearches(searchQuery.trim());
      setRecentSearches(prev => [searchQuery.trim(), ...prev.slice(0, 9)]);
    }
  };

  const handleRecentSearchPress = (query: string) => {
    setSearchQuery(query);
  };

  const handleTrendingTagPress = (tag: string) => {
    setSearchQuery(tag);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  const renderSearchResult = ({item}: {item: any}) => (
    <TouchableOpacity style={styles.resultItem}>
      <FastImage
        source={{uri: item.photoURL || `https://picsum.photos/50/50?random=${item.id}`}}
        style={styles.resultAvatar}
      />
      <View style={styles.resultInfo}>
        <Text style={styles.resultName}>{item.displayName}</Text>
        <Text style={styles.resultUsername}>@{item.username}</Text>
        {item.bio && <Text style={styles.resultBio} numberOfLines={1}>{item.bio}</Text>}
      </View>
      <TouchableOpacity style={styles.followButton}>
        <Text style={styles.followButtonText}>Follow</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users, music, hashtags..."
            placeholderTextColor={colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Icon name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      {searchQuery.length > 0 ? (
        <FlatList
          data={searchResults}
          renderItem={renderSearchResult}
          keyExtractor={(item) => item.id}
          style={styles.resultsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            loading ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Searching...</Text>
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Icon name="search-outline" size={64} color={colors.textTertiary} />
                <Text style={styles.emptyTitle}>No results found</Text>
                <Text style={styles.emptySubtitle}>
                  Try searching for something else
                </Text>
              </View>
            )
          }
        />
      ) : (
        <ScrollView style={styles.defaultContent}>
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent</Text>
                <TouchableOpacity onPress={() => setRecentSearches([])}>
                  <Text style={styles.clearText}>Clear all</Text>
                </TouchableOpacity>
              </View>
              {recentSearches.map((query, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.recentItem}
                  onPress={() => handleRecentSearchPress(query)}>
                  <Icon name="time-outline" size={20} color={colors.textSecondary} />
                  <Text style={styles.recentText}>{query}</Text>
                  <TouchableOpacity
                    onPress={() => setRecentSearches(prev => prev.filter((_, i) => i !== index))}>
                    <Icon name="close" size={16} color={colors.textTertiary} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Trending Tags */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Trending</Text>
            <View style={styles.tagsContainer}>
              {trendingTags.map((tag, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.tagItem}
                  onPress={() => handleTrendingTagPress(tag)}>
                  <Text style={styles.tagText}>#{tag}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Discover Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Discover</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {[1, 2, 3, 4, 5].map((item) => (
                <TouchableOpacity key={item} style={styles.discoverItem}>
                  <FastImage
                    source={{uri: `https://picsum.photos/120/120?random=${item}`}}
                    style={styles.discoverImage}
                  />
                  <Text style={styles.discoverText}>Genre {item}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primaryBackground,
  },
  header: {
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.borderColor,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardBackground,
    borderRadius: dimensions.borderRadiusLarge,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  resultsList: {
    flex: 1,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 12,
  },
  resultAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  resultInfo: {
    flex: 1,
    marginLeft: 12,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  resultUsername: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  resultBio: {
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 4,
  },
  followButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: dimensions.borderRadius,
  },
  followButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  defaultContent: {
    flex: 1,
  },
  section: {
    paddingHorizontal: dimensions.defaultPadding,
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  clearText: {
    fontSize: 14,
    color: colors.primary,
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  recentText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tagItem: {
    backgroundColor: colors.cardBackground,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: dimensions.borderRadiusLarge,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
  },
  discoverItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 120,
  },
  discoverImage: {
    width: 120,
    height: 120,
    borderRadius: dimensions.borderRadius,
  },
  discoverText: {
    fontSize: 14,
    color: colors.textPrimary,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

export default SearchScreen;
