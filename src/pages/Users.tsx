import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  Card, 
  Button, 
  Input, 
  Space, 
  Alert, 
  Spin,
  Pagination,
  Modal as AntModal
} from 'antd';
import {
  UnorderedListOutlined,
  AppstoreOutlined,
  LogoutOutlined,
  SearchOutlined,
  PlusOutlined
} from '@ant-design/icons';
import {
  fetchAllUsers,
  createUser,
  updateUser,
  deleteUser,
  setCurrentPage,
} from '../redux/slices/userSlice';
import { logout } from '../redux/slices/authSlice';
import UserTable from '../components/UserTable';
import UserCard from '../components/UserCard';
import UserModal from '../components/UserModal';
import { RootState, User, UserFormData, ViewMode, PaginationInfo } from '../types';
import { AppDispatch } from '../redux/store';

const { Search } = Input;
const { confirm } = AntModal;

const Users: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { allUsers, loading, error, currentPage, perPage } = useSelector(
    (state: RootState) => state.users
  );

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isAuthenticated && allUsers.length === 0) {
      dispatch(fetchAllUsers());
    }
  }, [dispatch, isAuthenticated, allUsers.length]);

  // Filter users based on search query (client-side)
  const filteredUsers = useMemo<User[]>(() => {
    if (!searchQuery.trim()) {
      return allUsers;
    }
    
    const query = searchQuery.toLowerCase();
    return allUsers.filter((user) => 
      user.first_name.toLowerCase().includes(query) ||
      user.last_name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  }, [allUsers, searchQuery]);

  // Paginate filtered users (client-side)
  const { paginatedUsers, totalPages, total } = useMemo<PaginationInfo>(() => {
    const startIndex = (currentPage - 1) * perPage;
    const endIndex = startIndex + perPage;
    const paginated = filteredUsers.slice(startIndex, endIndex);
    const pages = Math.ceil(filteredUsers.length / perPage);
    
    return {
      paginatedUsers: paginated,
      totalPages: pages || 1,
      total: filteredUsers.length
    };
  }, [filteredUsers, currentPage, perPage]);

  const handlePageChange = (page: number): void => {
    dispatch(setCurrentPage(page));
  };

  const handleCreateUser = (): void => {
    setModalMode('create');
    setSelectedUser(null);
    setIsModalOpen(true);
  };

  const handleEditUser = (user: User): void => {
    setModalMode('edit');
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDeleteUser = (user: User): void => {
    confirm({
      title: 'Delete User',
      content: `Are you sure you want to delete ${user.first_name} ${user.last_name}?`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk() {
        dispatch(deleteUser(user.id)).then((result) => {
          if (deleteUser.fulfilled.match(result)) {
            showMessage('User deleted successfully');
            
            // Adjust page if needed
            if (paginatedUsers.length === 1 && currentPage > 1) {
              dispatch(setCurrentPage(currentPage - 1));
            }
          }
        });
      },
    });
  };

  const handleModalSubmit = (formData: UserFormData): void => {
    if (modalMode === 'create') {
      dispatch(createUser(formData)).then((result) => {
        if (createUser.fulfilled.match(result)) {
          showMessage('User created successfully');
          dispatch(setCurrentPage(1)); // Go to first page to see new user
        }
      });
    } else if (selectedUser) {
      dispatch(updateUser({ id: selectedUser.id, userData: formData })).then((result) => {
        if (updateUser.fulfilled.match(result)) {
          showMessage('User updated successfully');
        }
      });
    }
  };

  const showMessage = (message: string): void => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleLogout = (): void => {
    dispatch(logout());
    navigate('/login');
  };

  const handleSearch = (value: string): void => {
    setSearchQuery(value);
    dispatch(setCurrentPage(1));
  };

  return (
    <div className="users-layout">
      <div className="users-header">
        <h1 className="users-header-title">User Management</h1>
        <Button
          type="primary"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
        >
          Logout
        </Button>
      </div>

      <div className="users-content">
        <Card className="users-card">
          <div className="users-header-section">
            <h2 className="users-title">Users</h2>
            <div className="users-actions">
              <Search
                placeholder="Search by name or email..."
                allowClear
                enterButton={<SearchOutlined />}
                size="large"
                onSearch={handleSearch}
                onChange={(e) => !e.target.value && handleSearch('')}
                style={{ width: 300 }}
              />
              <Button
                type="primary"
                icon={<PlusOutlined />}
                size="large"
                onClick={handleCreateUser}
              >
                Create User
              </Button>
            </div>
          </div>

          <div className="view-mode-buttons">
            <Space>
              <Button
                type={viewMode === 'table' ? 'primary' : 'default'}
                icon={<UnorderedListOutlined />}
                onClick={() => setViewMode('table')}
              >
                Table
              </Button>
              <Button
                type={viewMode === 'card' ? 'primary' : 'default'}
                icon={<AppstoreOutlined />}
                onClick={() => setViewMode('card')}
              >
                Card
              </Button>
            </Space>
          </div>

          {successMessage && (
            <Alert
              message={successMessage}
              type="success"
              closable
              onClose={() => setSuccessMessage('')}
              style={{ marginBottom: 16 }}
            />
          )}

          {error && (
            <Alert
              message={error}
              type="error"
              closable
              style={{ marginBottom: 16 }}
            />
          )}

          {loading ? (
            <div className="loading-container">
              <Spin size="large" tip="Loading users..." />
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div className="empty-state">
              {searchQuery ? 'No users found matching your search' : 'No users found'}
            </div>
          ) : viewMode === 'table' ? (
            <UserTable
              users={paginatedUsers}
              onEdit={handleEditUser}
              onDelete={handleDeleteUser}
            />
          ) : (
            <div className="user-cards-grid">
              {paginatedUsers.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onEdit={handleEditUser}
                  onDelete={handleDeleteUser}
                />
              ))}
            </div>
          )}

          {!loading && paginatedUsers.length > 0 && totalPages > 1 && (
            <div className="users-pagination">
              <Pagination
                current={currentPage}
                total={total}
                pageSize={perPage}
                onChange={handlePageChange}
                showSizeChanger={false}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} users`}
              />
            </div>
          )}
        </Card>
      </div>

      <UserModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        user={selectedUser}
        mode={modalMode}
      />
    </div>
  );
};

export default Users;